type DisabledSession = {
  readonly user: {
    readonly id: string;
    readonly name?: string | null;
    readonly image?: string | null;
    readonly role?: string;
  };
} | null;

type AuthErrorContext = {
  readonly error: {
    readonly message: string;
  };
};

type SocialSignInOptions = {
  readonly provider: "google" | "github";
  readonly callbackURL?: string;
  readonly fetchOptions?: {
    readonly onSuccess?: () => void;
    readonly onError?: (context: AuthErrorContext) => void;
  };
};

const disabledAuthError: AuthErrorContext = {
  error: { message: "Authentication is disabled." },
};

export const useSession = (): {
  readonly data: DisabledSession;
  readonly isPending: false;
  readonly error: null;
} => ({
  data: null,
  isPending: false,
  error: null,
});

export const signIn = {
  social: async (options: SocialSignInOptions): Promise<void> => {
    options.fetchOptions?.onError?.(disabledAuthError);
  },
};

export const signUp = {
  email: async (): Promise<void> => {
    throw new Error(disabledAuthError.error.message);
  },
};

export const signOut = (): Promise<void> => Promise.resolve();

export const authClient = {
  signIn,
  signUp,
  useSession,
  signOut,
};
