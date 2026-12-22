import { useSyncExternalStore } from 'react';
import { localAuth } from './local';

/** Port: what the app needs from a sign-in provider. The screens and the API client only know this. */
export type Auth = {
  /** The signed-in person's email, or null. */
  email(): string | null;
  token(): Promise<string | null>;
  signIn(email: string): Promise<void>;
  signOut(): void;
  subscribe(listener: () => void): () => void;
};

// TODO(launch): local sign-in only, which accepts any email. The Cognito adapter replaces it here once
// the user pool exists in arche-infra.
export const auth: Auth = localAuth;

/** Re-renders when somebody signs in or out, in this tab or another one. */
export const useEmail = () => useSyncExternalStore(auth.subscribe, auth.email);
