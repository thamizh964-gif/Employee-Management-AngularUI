export interface ApiResult {
  success: boolean;
  message?: string | null;
}

export function isOk(response: ApiResult): boolean {
  return response.success;
}

export function failMessage(response: ApiResult, fallback: string): string {
  return response.message?.trim() || fallback;
}
