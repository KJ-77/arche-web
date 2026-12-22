import createClient, { type Middleware } from 'openapi-fetch';
import { auth } from '@/auth/auth';
import type { components, paths } from './schema';

export type Schemas = components['schemas'];

/** A refusal from the API. Branch on `code`; show `message`. */
export class ApiError extends Error {
  override readonly name = 'ApiError';

  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
    readonly requestId?: string,
  ) {
    super(message);
  }
}

const signIn: Middleware = {
  async onRequest({ request }) {
    const token = await auth.token();
    if (token) request.headers.set('authorization', `Bearer ${token}`);
    return request;
  },
  onResponse({ response }) {
    // The session ended on the server's side, so end it here too. The router then shows sign-in.
    if (response.status === 401) auth.signOut();
  },
};

export const baseUrl = import.meta.env.VITE_API_URL ?? '/api';
/** Every path, parameter and answer is typed from the API's own documentation. */
export const api = createClient<paths>({ baseUrl });
api.use(signIn);

/** Turns a result into its data, or throws. Queries and mutations then have one kind of failure. */
export function unwrap<T>(result: { data?: T; error?: unknown; response: Response }): T {
  if (result.response.ok) return result.data as T;
  const error = (result.error as Partial<Schemas['Error']> | undefined)?.error;
  throw new ApiError(
    result.response.status,
    error?.code ?? 'UNKNOWN',
    error?.message ?? 'The server gave an answer we did not understand.',
    error?.requestId,
  );
}

/** What to tell a person. Anything that isn't an ApiError never reached the server. */
export function messageFor(error: unknown): string {
  if (!(error instanceof ApiError)) return 'We could not reach the server. Check your connection and try again.';
  return error.status >= 500 && error.requestId ? `${error.message} (Reference: ${error.requestId})` : error.message;
}
