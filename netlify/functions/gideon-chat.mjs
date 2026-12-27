import { handleGideonChatRequest } from '../../server/gideon/chatHandler.mjs';

export default async function handler(request) {
  let body = null;
  if (request.method === 'POST') {
    try {
      body = await request.json();
    } catch {
      return new Response(
        JSON.stringify({ code: 'INVALID_JSON', error: 'Invalid JSON payload.' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }
  }

  const headers = {};
  request.headers.forEach((value, key) => {
    headers[key.toLowerCase()] = value;
  });

  return handleGideonChatRequest({
    method: request.method,
    headers,
    body,
    env: process.env,
  });
}

export const config = {
  path: '/api/gideon/chat',
};
