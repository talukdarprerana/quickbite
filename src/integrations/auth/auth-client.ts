type AuthResponse<T = Record<string, unknown>> = {
  data?: T;
  error: Error | null;
};

export const authClient = {
  signIn: async (_credentials?: Record<string, unknown>): Promise<AuthResponse> => ({
    error: new Error("Auth not configured for offline build"),
  }),
  signInWithOAuth: async (_options?: Record<string, unknown>): Promise<AuthResponse> => ({
    error: new Error("Auth not configured for offline build"),
  }),
  signUp: async (_credentials?: Record<string, unknown>): Promise<AuthResponse> => ({
    error: new Error("Auth not configured for offline build"),
  }),
  signOut: async (): Promise<AuthResponse> => ({
    error: null,
  }),
  getSession: async (): Promise<{ data: { session: null }; error: null }> => ({
    data: { session: null },
    error: null,
  }),
  getUser: async (): Promise<{ data: { user: null }; error: null }> => ({
    data: { user: null },
    error: null,
  }),
  onAuthStateChange: (_callback?: (event: string, session: null) => void) => ({
    data: {
      subscription: {
        unsubscribe: () => {},
      },
    },
  }),
};

export default authClient;