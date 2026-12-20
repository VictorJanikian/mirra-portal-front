import api from './api'
import type { AxiosResponse } from 'axios'
import type { AuthResponse, SocialLoginPending, SocialLoginProvider } from '@/types'

export default {
  login(email: string, password: string): Promise<AxiosResponse<AuthResponse>> {
    return api.post('/api/account/login', { Email: email, Password: password })
  },

  register(name: string, email: string, password: string, country: string, referralCode?: string): Promise<AxiosResponse<void>> {
    const payload: Record<string, string> = { Name: name, Email: email, Password: password, Country: country }
    if (referralCode) payload.ReferralCode = referralCode
    return api.post('/api/account/register', payload)
  },

  socialLogin(provider: SocialLoginProvider, idToken: string, nonce: string, country?: string, referralCode?: string): Promise<AxiosResponse<AuthResponse | SocialLoginPending>> {
    return api.post('/api/account/social-login', { Provider: provider, IdToken: idToken, Nonce: nonce, Country: country, ReferralCode: referralCode })
  },

  activate(email: string, code: string, externalLoginTicket?: string): Promise<AxiosResponse<AuthResponse>> {
    return api.post('/api/account/activate', { Email: email, Code: code, ExternalLoginTicket: externalLoginTicket })
  },

  createWordpressLoginCode(codeChallenge: string): Promise<AxiosResponse<{ Code: string }>> {
    return api.post('/api/account/wordpress-login/code', { CodeChallenge: codeChallenge })
  },

  forgotPassword(email: string): Promise<AxiosResponse<void>> {
    return api.post('/api/account/forgot-password', { Email: email })
  },

  resetPassword(email: string, code: string, newPassword: string): Promise<AxiosResponse<AuthResponse>> {
    return api.post('/api/account/reset-password', { Email: email, Code: code, NewPassword: newPassword })
  }
}
