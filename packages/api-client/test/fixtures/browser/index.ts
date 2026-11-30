import {
  createApiClient,
  PathsApiAuthBrowserLoginMfaVerifyPostParametersHeaderXOHealthClient,
  PublicProfessionalSortField,
  type ApiTransport,
  type ApiTransportRequest,
} from '@ohealth/api-client';

const transport: ApiTransport = async (request: ApiTransportRequest) => {
  window.dispatchEvent(
    new CustomEvent('ohealth-request', {
      detail: request.operationId,
    }),
  );

  return {
    status: 200,
    data: {},
  };
};

const client = createApiClient({
  baseUrl: window.location.origin,
  transport,
});

void client.AuthController_getProfile();
void client.BrowserSessionController_refresh({
  headerParameters: {
    'X-OHealth-Client':
      PathsApiAuthBrowserLoginMfaVerifyPostParametersHeaderXOHealthClient.browser,
  },
});

// A web caller follows the public journey using only generated operations and
// response types. Empty pages end the journey without inventing an identifier.
async function browsePublicDiscovery(from: string, to: string) {
  const catalogue = await client.PublicSpecialityController_list({
    query: { limit: 20 },
  });
  const speciality = catalogue.data.items[0];
  if (!speciality) return;
  const directory = await client.PublicProfessionalController_list({
    query: {
      speciality_id: speciality.id,
      sort: PublicProfessionalSortField.rating,
      limit: 20,
    },
  });
  const professional = directory.data.items[0];
  if (!professional) return;
  const detail = await client.PublicProfessionalController_findOne({
    path: { id: professional.id },
  });
  const availability =
    await client.PublicProfessionalController_findAvailability({
      path: { id: detail.data.id },
      query: { from, to },
    });
  return availability.data.days.flatMap((day) => day.slots);
}

void browsePublicDiscovery('2031-03-10', '2031-03-16');
void client.BrowserSessionController_completeGoogle({
  headerParameters: {
    'X-OHealth-Client':
      PathsApiAuthBrowserLoginMfaVerifyPostParametersHeaderXOHealthClient.browser,
  },
  body: {
    transaction_id: '17d36477-ae70-4ac6-b557-d584bc840ad1',
    transaction_token: 't'.repeat(43),
    id_token: 'google-id-token',
  },
});

void client.BrowserSessionController_refresh({
  headerParameters: {
    // @ts-expect-error Origin is managed by the browser, not an SDK input.
    Origin: window.location.origin,
    'X-OHealth-Client':
      PathsApiAuthBrowserLoginMfaVerifyPostParametersHeaderXOHealthClient.browser,
  },
});
