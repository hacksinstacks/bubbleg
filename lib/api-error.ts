export function getErrorMessage(
  error: unknown,
  fallback = 'Internal server error'
) {
  if (error instanceof Error && error.message) {
    return error.message;
  }

  if (
    typeof error === 'object' &&
    error !== null &&
    'message' in error &&
    typeof error.message === 'string'
  ) {
    return error.message;
  }

  return fallback;
}

export function getDatabaseErrorMessage(error: { message?: string }) {
  if (error.message?.includes('schema cache')) {
    return `${error.message}. Run supabase/schema.sql in the Supabase SQL Editor, then retry.`;
  }

  return error.message || 'Database request failed';
}
