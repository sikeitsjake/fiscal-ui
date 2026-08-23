const localHosts = new Set(['localhost', '127.0.0.1', '[::1]']);
const isLocalDevelopment = localHosts.has(globalThis.location.hostname);

export const API_BASE_URL = isLocalDevelopment ? 'http://127.0.0.1:8000' : '/api';
