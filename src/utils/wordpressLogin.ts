import type { LocationQuery } from 'vue-router'

export interface WordpressLoginRequest {
  returnUrl: string
  codeChallenge: string
  state: string
}

export function parseWordpressLoginRequest(query: LocationQuery): WordpressLoginRequest | null {
  const { return_url: returnUrl, code_challenge: codeChallenge, state } = query
  if (typeof returnUrl !== 'string' || typeof codeChallenge !== 'string' || typeof state !== 'string') return null
  if (!isWebUrl(returnUrl)) return null
  return { returnUrl, codeChallenge, state }
}

// http é aceito porque há sites WordPress sem HTTPS; o código devolvido não serve para nada sem o verifier do plugin.
function isWebUrl(value: string): boolean {
  try {
    return ['http:', 'https:'].includes(new URL(value).protocol)
  } catch {
    return false
  }
}

export function buildWordpressReturnUrl(request: WordpressLoginRequest, result: Record<string, string>): string {
  const url = new URL(request.returnUrl)
  Object.entries({ ...result, state: request.state }).forEach(([name, value]) => url.searchParams.set(name, value))
  return url.toString()
}
