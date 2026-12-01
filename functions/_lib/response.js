import { corsHeaders } from './cors.js';

export function json(request, body, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
      ...corsHeaders(request),
      ...extraHeaders,
    },
  });
}

export function errorJson(request, status, error) {
  return json(request, { error }, status);
}
