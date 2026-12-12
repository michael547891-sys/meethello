import { get, put } from '@vercel/blob';

const PATHNAME = 'reservations/list.json';

function blobAuth() {
  const token = process.env.BOOKINGS_READ_WRITE_TOKEN || process.env.BLOB_READ_WRITE_TOKEN;
  return token ? { token } : {};
}

export async function readReservations() {
  let result;
  try {
    result = await get(PATHNAME, { access: 'private', useCache: false, ...blobAuth() });
  } catch {
    return [];
  }
  if (!result || result.statusCode !== 200 || !result.stream) return [];
  const text = await new Response(result.stream).text();
  if (!text) return [];
  try {
    const parsed = JSON.parse(text);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export async function writeReservations(records) {
  await put(PATHNAME, JSON.stringify(records), {
    access: 'private',
    addRandomSuffix: false,
    allowOverwrite: true,
    contentType: 'application/json',
    cacheControlMaxAge: 60,
    ...blobAuth(),
  });
}
