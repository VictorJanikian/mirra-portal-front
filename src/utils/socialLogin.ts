import type { SocialLoginAccount, SocialLoginProvider } from '@/types'

const PENDING_LOGIN_KEY = 'mirra_social_login'

interface ProviderSettings {
  authorizeUrl: string
  clientId: string | undefined
  extraParams: Record<string, string>
}

interface PendingSocialLogin {
  account: SocialLoginAccount
  redirect?: string
  provider: SocialLoginProvider
  state: string
  nonce: string
}

export interface SocialLoginResult {
  provider: SocialLoginProvider
  idToken: string
  nonce: string
}

const PROVIDERS: Record<SocialLoginProvider, ProviderSettings> = {
  Google: {
    authorizeUrl: 'https://accounts.google.com/o/oauth2/v2/auth',
    clientId: process.env.VUE_APP_GOOGLE_CLIENT_ID,
    extraParams: { prompt: 'select_account' }
  },
  Microsoft: {
    authorizeUrl: 'https://login.microsoftonline.com/common/oauth2/v2.0/authorize',
    clientId: process.env.VUE_APP_MICROSOFT_CLIENT_ID,
    extraParams: { response_mode: 'fragment', prompt: 'select_account' }
  }
}

export function isSocialLoginEnabled(provider: SocialLoginProvider): boolean {
  return !!PROVIDERS[provider].clientId
}

function randomValue(): string {
  const bytes = new Uint8Array(16)
  crypto.getRandomValues(bytes)
  return Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('')
}

// Única URL de retorno cadastrada no Google e na Microsoft, usada por clientes e afiliados.
// Quem iniciou o login fica registrado no PendingSocialLogin, e é isso (não a URL) que define para onde a pessoa vai.
function callbackUrl(): string {
  return `${window.location.origin}/affiliate/callback`
}

// Fluxo OpenID Connect implícito (response_type=id_token): o provedor devolve o id_token no fragmento da URL
// e a API valida assinatura, audiência e nonce. Assim não precisamos de SDKs dos provedores nem de client secret.
export function startSocialLogin(provider: SocialLoginProvider, account: SocialLoginAccount, redirect?: string): void {
  const settings = PROVIDERS[provider]
  const pending: PendingSocialLogin = { account, redirect, provider, state: randomValue(), nonce: randomValue() }
  sessionStorage.setItem(PENDING_LOGIN_KEY, JSON.stringify(pending))

  const params = new URLSearchParams({
    client_id: settings.clientId || '',
    redirect_uri: callbackUrl(),
    response_type: 'id_token',
    scope: 'openid email profile',
    state: pending.state,
    nonce: pending.nonce,
    ...settings.extraParams
  })
  window.location.assign(`${settings.authorizeUrl}?${params.toString()}`)
}

function readPendingLogin(): PendingSocialLogin | null {
  return JSON.parse(sessionStorage.getItem(PENDING_LOGIN_KEY) || 'null')
}

export function getSocialLoginOrigin(): { account: SocialLoginAccount, redirect?: string } {
  const pending = readPendingLogin()
  return { account: pending?.account || 'customer', redirect: pending?.redirect }
}

export function completeSocialLogin(fragment: string): SocialLoginResult {
  const pending = readPendingLogin()
  sessionStorage.removeItem(PENDING_LOGIN_KEY)

  const params = new URLSearchParams(fragment.replace(/^#/, ''))
  if (!pending || params.get('state') !== pending.state) {
    throw new Error('The sign-in session is invalid or has expired. Please try again.')
  }

  const idToken = params.get('id_token')
  if (params.get('error') || !idToken) {
    throw new Error('Social sign in was cancelled or failed. Please try again.')
  }

  return { provider: pending.provider, idToken, nonce: pending.nonce }
}
