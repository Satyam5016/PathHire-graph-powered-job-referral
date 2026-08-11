import { AlertTriangle, DatabaseZap } from "lucide-react";
import { isDatabaseUnavailableError } from "../api/client";

type ErrorStateProps = {
  title?: string;
  message?: string;
  error?: unknown;
  onRetry?: () => void;
};

export function ErrorState({
  title = "Something went wrong",
  message = "The API request failed.",
  error,
  onRetry
}: ErrorStateProps) {
  if (isDatabaseUnavailableError(error)) {
    return (
      <div className="flex min-h-48 flex-col items-center justify-center rounded-lg border border-amber-200 bg-amber-50 px-6 py-8 text-center shadow-sm">
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-amber-100 text-amber-700">
          <DatabaseZap className="h-6 w-6" aria-hidden="true" />
        </span>
        <h2 className="mt-3 text-base font-semibold text-amber-950">Graph database unavailable</h2>
        <p className="mt-1 max-w-md text-sm leading-6 text-amber-800">
          PathHire is running, but CognoDB cannot be reached right now. Check the database connection and try again.
        </p>
        {onRetry ? (
          <button
            type="button"
            className="mt-4 inline-flex h-10 items-center justify-center rounded-md bg-amber-900 px-4 text-sm font-semibold text-white transition hover:bg-amber-800"
            onClick={onRetry}
          >
            Retry
          </button>
        ) : null}
      </div>
    );
  }

  return (
    <div className="flex min-h-48 flex-col items-center justify-center rounded-lg border border-red-200 bg-red-50 px-6 py-8 text-center shadow-sm">
      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-red-100 text-red-600">
        <AlertTriangle className="h-6 w-6" aria-hidden="true" />
      </span>
      <h2 className="mt-3 text-base font-semibold text-red-950">{title}</h2>
      <p className="mt-1 max-w-md text-sm leading-6 text-red-700">{message}</p>
      {onRetry ? (
        <button
          type="button"
          className="mt-4 inline-flex h-10 items-center justify-center rounded-md bg-red-700 px-4 text-sm font-semibold text-white transition hover:bg-red-600"
          onClick={onRetry}
        >
          Retry
        </button>
      ) : null}
    </div>
  );
}
