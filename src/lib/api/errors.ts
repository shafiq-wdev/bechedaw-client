export interface ApiErrorDetail {
  readonly field: string;
  readonly message: string;
}

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly details?: readonly ApiErrorDetail[];
  readonly requestId?: string;

  constructor(
    status: number,
    code: string,
    message: string,
    options: { details?: readonly ApiErrorDetail[]; requestId?: string } = {},
  ) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    if (options.details !== undefined && options.details.length > 0) {
      this.details = options.details;
    }
    if (options.requestId !== undefined && options.requestId.length > 0) {
      this.requestId = options.requestId;
    }
  }
}

export function isApiError(value: unknown): value is ApiError {
  return value instanceof ApiError;
}
