/**
 * Tiny helper that wraps sync or async operations and returns a tuple
 * `[value, error]` instead of throwing.
 */
// --- Types for the [value, error] pattern ---

/** Represents a successful outcome: [value, null]. */
export type TryCatchSuccess<T> = readonly [T, null];

/** Represents a failed outcome: [null, error]. */
export type TryCatchFailure<E> = readonly [null, E];

/** A result is either a success or a failure. */
export type TryCatchResult<T, E> = TryCatchSuccess<T> | TryCatchFailure<E>;

/** A standardized error type produced by `normalizeError`. */
export type StandardError = Error & { cause?: unknown };

// --- Overloads for a clean and intuitive API ---

/**
 * Wraps a synchronous function.
 * @param operation The function to execute.
 * @returns A tuple `[value, null]` on success or `[null, error]` on failure.
 */
export function tryCatch<T>(
  operation: () => T,
): TryCatchResult<T, StandardError>;

/**
 * Wraps a Promise.
 * @param operation The promise to await.
 * @returns A Promise resolving to `[value, null]` or `[null, error]`.
 */
export function tryCatch<T>(
  operation: Promise<T>,
): Promise<TryCatchResult<T, StandardError>>;

/**
 * Wraps an async function (that returns a Promise).
 * @param operation The async function to execute.
 * @returns A Promise resolving to `[value, null]` or `[null, error]`.
 */
export function tryCatch<T>(
  operation: () => Promise<T>,
): Promise<TryCatchResult<T, StandardError>>;

// --- Implementation ---

/**
 * Wraps sync or async operations and returns a tuple instead of throwing.
 * @param operation A function, async function, or Promise to execute/await.
 * @returns A tuple `[value, null]` on success or `[null, error]` on failure.
 */
export function tryCatch<T>(
  operation: (() => T | Promise<T>) | Promise<T>,
): TryCatchResult<T, StandardError> | Promise<TryCatchResult<T, StandardError>> {
  try {
    const resultOrPromise =
      typeof operation === "function" ? operation() : operation;

    if (resultOrPromise instanceof Promise) {
      return resultOrPromise
        .then((value: T): TryCatchSuccess<T> => [value, null])
        .catch((error: unknown): TryCatchFailure<StandardError> => [
          null,
          normalizeError(error),
        ]);
    }

    return [resultOrPromise, null];
  } catch (error) {
    return [null, normalizeError(error)];
  }
}

/**
 * Ensures the caught value is always an Error instance.
 * @param error The caught value from a catch block.
 * @returns A standardized Error object.
 */
function normalizeError(error: unknown): StandardError {
  if (error instanceof Error) {
    return error;
  }

  const newError: StandardError = new Error(
    "Operation failed with a non-error value.",
  );
  newError.cause = error;
  return newError;
}
