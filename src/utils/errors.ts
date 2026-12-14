export function extractErrorMessage(error: unknown, fallback: string): string {
  const responseData = (error as { response?: { data?: { Message?: string; message?: string } | string } }).response?.data
  if (typeof responseData === 'string' && responseData) return responseData
  if (responseData && typeof responseData === 'object') {
    const message = responseData.Message || responseData.message
    if (message) return message
  }
  if (!(error as { response?: unknown }).response && error instanceof Error && error.message) return error.message
  return fallback
}
