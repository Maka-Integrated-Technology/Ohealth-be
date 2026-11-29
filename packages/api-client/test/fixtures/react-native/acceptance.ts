import {
  createApiClient,
  isApiClientError,
  type ApiTransport,
} from '@ohealth/api-client';

type NativeFetch = (
  url: string,
  init: {
    method: string;
    headers: Record<string, string>;
    body?: string;
  },
) => Promise<{ status: number; json(): Promise<unknown> }>;

export interface ReactNativeAcceptanceInput {
  /** Development API URL reachable from the emulator or device. */
  baseUrl: string;
  /** Throwaway development account credential; never store it in this file. */
  refreshToken: string;
  fetcher: NativeFetch;
}

export interface ReactNativeAcceptanceResult {
  refreshOverJson: true;
  profileWithBearer: true;
  malformedRefreshRejected: true;
}

/** Run inside React Native with its actual global fetch and a disposable account. */
export async function runReactNativeAcceptance(
  input: ReactNativeAcceptanceInput,
): Promise<ReactNativeAcceptanceResult> {
  let accessToken: string | undefined;
  const transport: ApiTransport = async (operation) => {
    const headers = { ...operation.headers };
    if (operation.body !== undefined) {
      headers['Content-Type'] = operation.mediaType ?? 'application/json';
    }
    if (operation.operationId === 'AuthController_refreshToken') {
      if (
        operation.method !== 'POST' ||
        operation.body === undefined ||
        operation.cookies !== undefined ||
        Object.keys(headers).some((name) =>
          ['authorization', 'cookie', 'origin', 'x-ohealth-client'].includes(
            name.toLowerCase(),
          ),
        )
      ) {
        throw new Error('Mobile refresh transport violated its boundary.');
      }
    }
    const response = await input.fetcher(operation.url, {
      method: operation.method,
      headers,
      ...(operation.body === undefined
        ? {}
        : { body: JSON.stringify(operation.body) }),
    });
    return { status: response.status, data: await response.json() };
  };
  const client = createApiClient({
    baseUrl: input.baseUrl,
    transport,
    getHeaders: (): Record<string, string> =>
      accessToken ? { Authorization: `Bearer ${accessToken}` } : {},
  });

  const refreshed = await client.AuthController_refreshToken({
    body: { refresh_token: input.refreshToken },
  });
  if (
    !refreshed.data?.access_token ||
    !refreshed.data?.refresh_token ||
    refreshed.data.refresh_token === input.refreshToken
  ) {
    throw new Error('Mobile refresh response violated its contract.');
  }
  accessToken = refreshed.data.access_token;
  const profile = await client.AuthController_getProfile();
  if (profile.status_code !== 200 || !profile.data) {
    throw new Error('Bearer profile lookup failed.');
  }
  accessToken = undefined;

  let malformedRefreshRejected = false;
  try {
    await client.AuthController_refreshToken({
      body: { refresh_token: 'invalid' },
    });
  } catch (error) {
    malformedRefreshRejected = isApiClientError(error) && error.status === 400;
  }
  if (!malformedRefreshRejected) {
    throw new Error('Malformed mobile refresh was accepted.');
  }
  return {
    refreshOverJson: true,
    profileWithBearer: true,
    malformedRefreshRejected: true,
  };
}
