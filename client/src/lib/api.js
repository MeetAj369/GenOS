import { handleStaticRequest, streamStaticDebate } from './staticEngine.js';

const TOKEN_KEY = 'genos_jwt_token';
const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');
let forceStatic = import.meta.env.VITE_STATIC_DEMO === 'true';

export function getStoredToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setStoredToken(token) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

export async function apiRequest(path, { method = 'GET', body, headers = {} } = {}) {
  if (forceStatic) {
    return handleStaticRequest(path, { method, body });
  }

  const token = getStoredToken();
  try {
    const res = await fetch(`${API_BASE}${path}`, {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...headers,
      },
      ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
    });

    const contentType = res.headers.get('content-type') || '';
    // Static hosts (e.g., GitHub Pages) return 404 HTML for /api/*
    if (res.status === 404 && !contentType.includes('application/json')) {
      forceStatic = true;
      return handleStaticRequest(path, { method, body });
    }

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || `Request failed (${res.status})`);
    }
    return data;
  } catch (err) {
    // Only fall back automatically when running on a non-localhost static host
    if (window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1') {
      forceStatic = true;
      return handleStaticRequest(path, { method, body });
    }
    throw err;
  }
}

/**
 * Streams Server-Sent Events from POST /api/debates/stream (or standalone static fallback on GitHub Pages)
 */
export async function streamDebate({ topic, category, participants, onEvent }) {
  if (forceStatic) {
    return streamStaticDebate({ topic, category, participants, onEvent });
  }

  const token = getStoredToken();
  const res = await fetch(`${API_BASE}/api/debates/stream`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify({ topic, category, participants }),
  });

  if (res.status === 404) {
    forceStatic = true;
    return streamStaticDebate({ topic, category, participants, onEvent });
  }

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || `Stream failed (${res.status})`);
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });

    const chunks = buffer.split('\n\n');
    buffer = chunks.pop() || '';

    for (const chunk of chunks) {
      const lines = chunk.split('\n');
      let eventType = 'message';
      let dataLine = '';
      for (const line of lines) {
        if (line.startsWith('event:')) eventType = line.slice(6).trim();
        if (line.startsWith('data:')) dataLine += line.slice(5).trim();
      }
      if (dataLine) {
        try {
          onEvent(eventType, JSON.parse(dataLine));
        } catch {
          // ignore malformed partial chunk
        }
      }
    }
  }
}
