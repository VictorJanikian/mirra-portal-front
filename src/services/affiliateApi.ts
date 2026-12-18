import axios, { type InternalAxiosRequestConfig } from 'axios'
import router from '@/router'

export const AFFILIATE_TOKEN_KEY = 'mirra_affiliate_token'
export const AFFILIATE_USER_KEY = 'mirra_affiliate_user'

const affiliateApi = axios.create({
  baseURL: process.env.VUE_APP_API_BASE_URL,
  headers: { 'Content-Type': 'application/json' }
})

affiliateApi.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = localStorage.getItem(AFFILIATE_TOKEN_KEY)
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

affiliateApi.interceptors.response.use(
  response => response,
  error => {
    const isProtectedRequest = !!error.config?.headers?.Authorization
    if (error.response?.status === 401 && isProtectedRequest) {
      localStorage.removeItem(AFFILIATE_TOKEN_KEY)
      localStorage.removeItem(AFFILIATE_USER_KEY)
      router.push({ name: 'AffiliateLogin' })
    }
    return Promise.reject(error)
  }
)

export default affiliateApi
