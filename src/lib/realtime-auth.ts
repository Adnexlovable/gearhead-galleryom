/** Publishable keys (sb_publishable_…) are not user JWTs. Realtime rejects them as access tokens. */
export function realtimeAccessToken(token: string | null | undefined): string | null {
  if (!token || token.startsWith("sb_")) return null;
  return token;
}

type RealtimeAuthClient = {
  auth: {
    getSession: () => Promise<{ data: { session: { access_token?: string } | null } }>;
  };
  realtime: {
    accessToken?: (() => Promise<string | null>) | null;
    setAuth: (token?: string | null) => Promise<unknown>;
  };
};

/**
 * Anonymous visitors authenticate Realtime with the apikey query param only.
 * Signed-in sessions still pass their user JWT. Sending the publishable key as
 * access_token makes the socket close with an auth error.
 */
export async function bindPublicRealtimeAuth(client: RealtimeAuthClient) {
  client.realtime.accessToken = async () => {
    const { data } = await client.auth.getSession();
    return realtimeAccessToken(data.session?.access_token);
  };
  await client.realtime.setAuth();
}
