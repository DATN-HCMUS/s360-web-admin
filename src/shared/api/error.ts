import axios from 'axios';

export interface ApiValidationErrorItem {
  field?: string;
  error_code?: string;
  message?: string;
  details?: string;
}

export interface ApiErrorResponse {
  code?: number;
  message?: string;
  errors?: ApiValidationErrorItem[];
}

export interface ParsedApiError {
  code?: number;
  message: string;
  isNetworkError: boolean;
  fieldErrors: Record<string, string>;
  validationErrors: ApiValidationErrorItem[];
}

const toCamelCase = (value: string): string =>
  value.replace(/_([a-z])/g, (_, c: string) => c.toUpperCase()).replace(/^[A-Z]/, (c) => c.toLowerCase());

export const parseApiError = (error: unknown, fallback = 'Something went wrong. Please try again.'): ParsedApiError => {
  if (!axios.isAxiosError(error)) {
    return {
      message: fallback,
      isNetworkError: false,
      fieldErrors: {},
      validationErrors: []
    };
  }

  // No response usually means network/CORS/timeout.
  if (!error.response) {
    return {
      message: 'Network error. Please check your connection and try again.',
      isNetworkError: true,
      fieldErrors: {},
      validationErrors: []
    };
  }

  const payload = (error.response.data || {}) as ApiErrorResponse;
  const validationErrors = Array.isArray(payload.errors) ? payload.errors : [];
  const fieldErrors: Record<string, string> = {};

  validationErrors.forEach((item) => {
    const field = item.field?.trim();
    const message = item.message || item.details || payload.message || fallback;

    if (!field) return;

    // Keep original API key and camelCase alias so UI forms can match either style.
    fieldErrors[field] = message;
    fieldErrors[toCamelCase(field)] = message;
  });

  const firstValidationMessage = validationErrors[0]?.message || validationErrors[0]?.details;

  return {
    code: payload.code ?? error.response.status,
    message: firstValidationMessage || payload.message || error.message || fallback,
    isNetworkError: false,
    fieldErrors,
    validationErrors
  };
};

export const getFieldErrorMessage = (fieldErrors: Record<string, string>, ...aliases: string[]): string | undefined => {
  for (const alias of aliases) {
    if (fieldErrors[alias]) return fieldErrors[alias];
  }
  return undefined;
};
