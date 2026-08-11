type ApiEnvelope<T> = {
  data: T;
};

type ApiErrorEnvelope = {
  error?: string | {
    code?: string;
    message?: string;
  };
  message?: string;
};

type NestedApiErrorEnvelope = {
  error?: {
    code?: string;
    message?: string;
  };
};

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "";

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(message: string, status: number, code = "API_ERROR") {
    super(message);
    this.status = status;
    this.code = code;
  }
}

export function isDatabaseUnavailableError(error: unknown): boolean {
  return error instanceof ApiError && error.status === 503 && error.code === "DATABASE_UNAVAILABLE";
}

export async function getJson<T>(path: string): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`);

  if (!response.ok) {
    const body = (await response.json().catch(() => ({}))) as ApiErrorEnvelope;
    const nestedBody = body as NestedApiErrorEnvelope;
    const code = typeof body.error === "string" ? body.error : nestedBody.error?.code;
    const message =
      body.message ?? (typeof body.error === "object" ? body.error.message : undefined) ?? "Request failed";
    throw new ApiError(message, response.status, code);
  }

  const body = (await response.json()) as ApiEnvelope<T>;
  return body.data;
}
