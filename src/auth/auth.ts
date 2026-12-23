import { useSyncExternalStore } from 'react';
import { localAuth } from './local';
import type { Auth } from './port';

// TODO(launch): local sign-in only, which accepts any email. The Cognito adapter replaces it here once
// the user pool exists in arche-infra.
export const auth: Auth = localAuth;

/** Re-renders when somebody signs in or out, in this tab or another one. */
export const useEmail = () => useSyncExternalStore(auth.subscribe, auth.email);
