import { reactive, computed } from 'vue'
import authService from '@/services/authService'
import router from '@/router'
import { forgetUser, identifyUser } from '@/services/analytics'
import type { AuthResponse, SocialLoginPending, User } from '@/types'
import type { SocialLoginResult } from '@/utils/socialLogin'
import { forgetReferralCode, getRememberedReferralCode } from '@/utils/referralCode'

const HTTP_ACCEPTED = 202

// Vínculo de conta social aguardando a confirmação do código por e-mail. Fica na sessão do navegador
// (e não na URL) para que só quem fez o login social consiga concluir o vínculo.
const PENDING_EXTERNAL_LOGIN_KEY = 'mirra_pending_external_login'

interface AuthState {
  user: User | null
  token: string | null
}

const state = reactive<AuthState>({
  user: JSON.parse(localStorage.getItem('mirra_user') || 'null'),
  token: localStorage.getItem('mirra_token') || null
})

export function useAuth() {
  const isAuthenticated = computed(() => !!state.token)

  function setSession(data: AuthResponse): void {
    state.user = { Id: data.Id, Name: data.Name, Email: data.Email }
    state.token = data.Token.Value
    localStorage.setItem('mirra_token', data.Token.Value)
    localStorage.setItem('mirra_user', JSON.stringify(state.user))
    identifyUser(state.user)
  }

  async function login(email: string, password: string): Promise<void> {
    const { data } = await authService.login(email, password)
    setSession(data)
    const redirect = router.currentRoute.value.query.redirect as string | undefined
    router.push(redirect || { name: 'Home' })
  }

  async function socialLogin(
    { provider, idToken, nonce }: SocialLoginResult,
    options: { country?: string, redirect?: string }
  ): Promise<'done' | 'countryRequired'> {
    const { status, data } = await authService.socialLogin(provider, idToken, nonce, options.country, getRememberedReferralCode())

    if (status !== HTTP_ACCEPTED) {
      setSession(data as AuthResponse)
      forgetReferralCode()
      router.replace(options.redirect || { name: 'Home' })
      return 'done'
    }

    const { NextStep, Email, ExternalLoginTicket } = data as SocialLoginPending
    if (NextStep === 'CountryRequired') return 'countryRequired'

    sessionStorage.setItem(PENDING_EXTERNAL_LOGIN_KEY, ExternalLoginTicket || '')
    forgetReferralCode()
    const query: Record<string, string> = { email: Email }
    if (options.redirect) query.redirect = options.redirect
    router.replace({ name: 'Activate', query })
    return 'done'
  }

  async function register(name: string, email: string, password: string, country: string, referralCode?: string): Promise<void> {
    await authService.register(name, email, password, country, referralCode)
    sessionStorage.removeItem(PENDING_EXTERNAL_LOGIN_KEY)
    forgetReferralCode()
    const redirect = router.currentRoute.value.query.redirect as string | undefined
    const query: Record<string, string> = { email }
    if (redirect) query.redirect = redirect
    router.push({ name: 'Activate', query })
  }

  async function activate(email: string, code: string): Promise<void> {
    const externalLoginTicket = sessionStorage.getItem(PENDING_EXTERNAL_LOGIN_KEY) || undefined
    const { data } = await authService.activate(email, code, externalLoginTicket)
    sessionStorage.removeItem(PENDING_EXTERNAL_LOGIN_KEY)
    setSession(data)
    const redirect = router.currentRoute.value.query.redirect as string | undefined
    router.push(redirect || { name: 'Home' })
  }

  async function forgotPassword(email: string): Promise<void> {
    await authService.forgotPassword(email)
    const redirect = router.currentRoute.value.query.redirect as string | undefined
    const query: Record<string, string> = { email }
    if (redirect) query.redirect = redirect
    router.push({ name: 'ResetPassword', query })
  }

  async function resetPassword(email: string, code: string, newPassword: string): Promise<void> {
    const { data } = await authService.resetPassword(email, code, newPassword)
    setSession(data)
    const redirect = router.currentRoute.value.query.redirect as string | undefined
    router.push(redirect || { name: 'Home' })
  }

  function logout(): void {
    state.user = null
    state.token = null
    localStorage.removeItem('mirra_token')
    localStorage.removeItem('mirra_user')
    forgetUser()
    router.push({ name: 'Login' })
  }

  return { state, isAuthenticated, login, socialLogin, register, activate, forgotPassword, resetPassword, logout }
}
