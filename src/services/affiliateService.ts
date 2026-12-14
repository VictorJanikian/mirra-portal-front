import affiliateApi from './affiliateApi'
import type { AxiosResponse } from 'axios'
import type { Affiliate, AffiliateActivationRequired, AffiliateAuthResponse, ReferredCustomer, SocialLoginProvider } from '@/types'

export default {
  register(name: string, email: string, password: string): Promise<AxiosResponse<Affiliate>> {
    return affiliateApi.post('/api/affiliate/register', { Name: name, Email: email, Password: password })
  },

  activate(email: string, code: string, externalLoginTicket?: string): Promise<AxiosResponse<AffiliateAuthResponse>> {
    return affiliateApi.post('/api/affiliate/activate', { Email: email, Code: code, ExternalLoginTicket: externalLoginTicket })
  },

  login(email: string, password: string): Promise<AxiosResponse<AffiliateAuthResponse>> {
    return affiliateApi.post('/api/affiliate/login', { Email: email, Password: password })
  },

  socialLogin(provider: SocialLoginProvider, idToken: string, nonce: string): Promise<AxiosResponse<AffiliateAuthResponse | AffiliateActivationRequired>> {
    return affiliateApi.post('/api/affiliate/social-login', { Provider: provider, IdToken: idToken, Nonce: nonce })
  },

  getMe(): Promise<AxiosResponse<Affiliate>> {
    return affiliateApi.get('/api/affiliate/me')
  },

  getReferrals(): Promise<AxiosResponse<ReferredCustomer[]>> {
    return affiliateApi.get('/api/affiliate/referrals')
  }
}
