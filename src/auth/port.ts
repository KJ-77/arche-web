/** What the app needs from a sign-in provider. The screens and the API client only know this. */
export type Auth = {
  /** The signed-in person's email, or null. */
  email: () => string | null;
  token: () => Promise<string | null>;
  signIn: (email: string) => Promise<void>;
  signOut: () => void;
  subscribe: (listener: () => void) => () => void;
};
