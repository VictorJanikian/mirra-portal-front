const REFERRAL_CODE_KEY = 'mirra_referral_code'
export const REFERRAL_CODE_QUERY_PARAM = 'referralCode'

// O cliente indicado pode chegar por qualquer rota (ex.: /login) e só depois ir para o cadastro,
// então o código da URL fica guardado até o cadastro ser concluído.
export function rememberReferralCode(referralCode: unknown): void {
  if (typeof referralCode === 'string' && referralCode.trim()) {
    localStorage.setItem(REFERRAL_CODE_KEY, referralCode.trim().toUpperCase())
  }
}

export function getRememberedReferralCode(): string | undefined {
  return localStorage.getItem(REFERRAL_CODE_KEY) || undefined
}

export function forgetReferralCode(): void {
  localStorage.removeItem(REFERRAL_CODE_KEY)
}

export function buildReferralLink(referralCode: string): string {
  return `${window.location.origin}/register?${REFERRAL_CODE_QUERY_PARAM}=${encodeURIComponent(referralCode)}`
}
