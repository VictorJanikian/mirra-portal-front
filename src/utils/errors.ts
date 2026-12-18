type ApiError = {
  response?: {
    status?: number
    data?: { Message?: string; message?: string } | string
  }
}

export function extractErrorMessage(error: unknown, fallback: string): string {
  const response = (error as ApiError).response
  if (!response || (response.status ?? 500) >= 500) return fallback

  const responseData = response.data
  if (typeof responseData === 'string' && responseData) return responseData
  if (responseData && typeof responseData === 'object') {
    const message = responseData.Message || responseData.message
    if (message) return message
  }
  return fallback
}
