import { CORS_ORIGINS } from './config.js';

export function corsHeaders(request) {
  const origin = request.headers.get('Origin') || request.headers.get('origin');
  if (!origin || !CORS_ORIGINS.includes(origin)) return {};
  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Methods': 'GET, OPTIONS',
    'Access-Control-Allow-Headers': 'Authorization, Content-Type, X-API-Key',
    'Access-Control-Max-Age': '86400',
    Vary: 'Origin',
  };
}

export function handleCorsPreflight(request) {
  const origin = request.headers.get('Origin') || request.headers.get('origin');
  if (!origin || !CORS_ORIGINS.includes(origin)) {
    return new Response(null, { status: 403 });
  }
  return new Response(null, { status: 204, headers: corsHeaders(request) });
}
