import { reactive, computed } from 'vue'
import affiliateService from '@/services/affiliateService'
import { AFFILIATE_TOKEN_KEY, AFFILIATE_USER_KEY } from '@/services/affiliateApi'
import router from '@/router'
import type { Affiliate, AffiliateActivationRequired, AffiliateAuthResponse, SocialLoginProvider } from '@/types'

const HTTP_ACCEPTED = 202

// Vínculo de conta social aguardando a confirmação do código por e-mail. Fica na sessão do navegador
// (e não na URL) para que só quem fez o login social consiga concluir o vínculo.
const PENDING_EXTERNAL_LOGIN_KEY = 'mirra_affiliate_pending_external_login'

interface AffiliateAuthState {
  affiliate: Affiliate | null
  token: string | null
}

const state = reactive<AffiliateAuthState>({
  affiliate: JSON.parse(localStorage.getItem(AFFILIATE_USER_KEY) || 'null'),
  token: localStorage.getItem(AFFILIATE_TOKEN_KEY) || null
})

export function useAffiliateAuth() {
  const isAuthenticated = computed(() => !!state.token)

  function startSession(data: AffiliateAuthResponse): void {
    state.affiliate = { Id: data.Id, Name: data.Name, Email: data.Email, ReferralCode: data.ReferralCode }
    state.token = data.Token.Value
    localStorage.setItem(AFFILIATE_TOKEN_KEY, data.Token.Value)
    localStorage.setItem(AFFILIATE_USER_KEY, JSON.stringify(state.affiliate))
    router.push({ name: 'AffiliateDashboard' })
  }

  async function login(email: string, password: string): Promise<void> {
    const { data } = await affiliateService.login(email, password)
    startSession(data)
  }

  async function socialLogin(provider: SocialLoginProvider, idToken: string, nonce: string): Promise<void> {
    const { status, data } = await affiliateService.socialLogin(provider, idToken, nonce)
    if (status === HTTP_ACCEPTED) {
      const { Email, ExternalLoginTicket } = data as AffiliateActivationRequired
      sessionStorage.setItem(PENDING_EXTERNAL_LOGIN_KEY, ExternalLoginTicket)
      router.push({ name: 'AffiliateActivate', query: { email: Email } })
      return
    }
    startSession(data as AffiliateAuthResponse)
  }

  async function register(name: string, email: string, password: string): Promise<void> {
    await affiliateService.register(name, email, password)
    sessionStorage.removeItem(PENDING_EXTERNAL_LOGIN_KEY)
    router.push({ name: 'AffiliateActivate', query: { email } })
  }

  async function activate(email: string, code: string): Promise<void> {
    const externalLoginTicket = sessionStorage.getItem(PENDING_EXTERNAL_LOGIN_KEY) || undefined
    const { data } = await affiliateService.activate(email, code, externalLoginTicket)
    sessionStorage.removeItem(PENDING_EXTERNAL_LOGIN_KEY)
    startSession(data)
  }

  function logout(): void {
    state.affiliate = null
    state.token = null
    localStorage.removeItem(AFFILIATE_TOKEN_KEY)
    localStorage.removeItem(AFFILIATE_USER_KEY)
    router.push({ name: 'AffiliateLogin' })
  }

  return { state, isAuthenticated, login, socialLogin, register, activate, logout }
}
