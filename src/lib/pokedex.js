const BASE_URL = 'https://nestjs-pokedex-api.vercel.app';

async function fetchJSON(path) {
  const url = BASE_URL + path;
  const response = await fetch(url);
  if (!response.ok) {
    const text = await response.text().catch(() => '');
    const msg = `Request to ${url} failed with ${response.status} ${response.statusText}` + (text ? `: ${text}` : '');
    const err = new Error(msg);
    err.status = response.status;
    throw err;
  }
  return response.json();
}

export async function getPokemons(opts = {}) {
  const { limit = 50, page = 1, name } = opts;

  const params = [];
  if (name != null && name !== '') params.push(`name=${encodeURIComponent(String(name))}`);
  if (limit != null) params.push(`limit=${encodeURIComponent(limit)}`);
  if (page != null) params.push(`page=${encodeURIComponent(page)}`)
  const query = params.length ? `?${params.join('&')}` : '';
  return fetchJSON(`/pokemons${query}`);
}

export async function getPokemon(nameOrId) {
  if (nameOrId == null || nameOrId === '') throw new TypeError('nameOrId is required');
  return fetchJSON(`/pokemons/${encodeURIComponent(String(nameOrId))}`);
}

export default {
  getPokemons,
  getPokemon,
};
