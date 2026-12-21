import type { Page, Route } from '@playwright/test';
import type { Character } from '../../src/api/types.ts';

const API_HOST = 'https://rickandmortyapi.com';
const PAGE_SIZE = 20;
const headers = { 'access-control-allow-origin': '*' };

const characters: Character[] = Array.from({ length: 60 }, (_, index) => {
  const id = index + 1;
  return {
    id,
    name: `${id % 2 === 0 ? 'Morty' : 'Rick'} ${id}`,
    status: 'Alive',
    species: 'Human',
    gender: 'Male',
    origin: { name: `Origin ${id}` },
    location: { name: `Location ${id}` },
    image: `${API_HOST}/api/character/avatar/${id}.jpeg`,
  };
});

function fulfillNotFound(route: Route) {
  return route.fulfill({ status: 404, headers, json: { error: 'There is nothing here' } });
}

function fulfillList(route: Route, params: URLSearchParams) {
  const page = Number(params.get('page') ?? '1');
  const name = (params.get('name') ?? '').toLowerCase();
  const matches = characters.filter((character) => character.name.toLowerCase().includes(name));
  const pages = Math.ceil(matches.length / PAGE_SIZE);
  if (page > pages) {
    return fulfillNotFound(route);
  }
  const results = matches.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const info = { count: matches.length, pages, next: null, prev: null };
  return route.fulfill({ headers, json: { info, results } });
}

function fulfillDetail(route: Route, id: number) {
  const character = characters.find((item) => item.id === id);
  return character ? route.fulfill({ headers, json: character }) : fulfillNotFound(route);
}

export async function stubApi(page: Page) {
  await page.route(`${API_HOST}/**`, (route) => {
    const { pathname, searchParams } = new URL(route.request().url());
    if (pathname.startsWith('/api/character/avatar/')) {
      return route.fulfill({
        contentType: 'image/svg+xml',
        body: '<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300" />',
      });
    }
    if (pathname === '/api/character') {
      return fulfillList(route, searchParams);
    }
    return fulfillDetail(route, Number(pathname.split('/').pop()));
  });
}
