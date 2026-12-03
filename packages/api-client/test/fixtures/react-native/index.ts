import {
  createApiClient,
  type ApiTransport,
  type ApiTransportRequest,
} from '@ohealth/api-client';

declare const nativeRequest: (request: ApiTransportRequest) => Promise<unknown>;

const transport: ApiTransport = async (request: ApiTransportRequest) => ({
  status: 200,
  data: await nativeRequest(request),
});

const client = createApiClient({
  baseUrl: 'https://api.ohealth.example',
  transport,
  getHeaders: async () => ({
    Authorization: 'Bearer value-from-secure-storage',
  }),
});

void client.BookingController_findOne({
  path: {
    id: 'booking-id',
  },
});

// Mobile can browse anonymously before its authenticated booking flow.
const anonymous = createApiClient({
  baseUrl: 'https://api.ohealth.example',
  transport,
});

async function browsePublicDiscovery(from: string, to: string) {
  const catalogue = await anonymous.PublicSpecialityController_list();
  const speciality = catalogue.data.items[0];
  if (!speciality) return;
  const directory = await anonymous.PublicProfessionalController_list({
    query: { speciality_id: speciality.id, limit: 20 },
  });
  const professional = directory.data.items[0];
  if (!professional) return;
  const detail = await anonymous.PublicProfessionalController_findOne({
    path: { id: professional.id },
  });
  const availability =
    await anonymous.PublicProfessionalController_findAvailability({
      path: { id: detail.data.id },
      query: { from, to },
    });
  return availability.data.days.flatMap((day) => day.slots);
}

void browsePublicDiscovery('2031-03-10', '2031-03-16');
