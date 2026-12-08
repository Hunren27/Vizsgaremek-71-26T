import { HttpClient } from '../../api/http/HttpClient';
import { API_BASE_URL } from '../../config';
import type { ApiResponse } from '../../models/api';

type JsonObject = Record<string, unknown>;

interface Resource {
  path: string;
  label: string;
  keys: readonly string[];
  requiresToken?: boolean;
  create: JsonObject;
  update?: JsonObject;
}

export const resources: readonly Resource[] = [
  {
    path: '/products',
    label: 'Termékek',
    keys: ['id'],
    create: { name: 'CRUD mintatermék', price: 1990, stock: 5, description: null, imageUrl: null },
  },
  {
    path: '/users',
    label: 'Felhasználók',
    keys: ['id'],
    requiresToken: true,
    create: { name: 'Teszt Elek', email: 'crud-teszt@example.com', password: 'LocalTest123!' },
    update: { name: 'Teszt Elek', email: 'crud-teszt@example.com' },
  },
  {
    path: '/account-types',
    label: 'Fióktípusok',
    keys: ['code'],
    requiresToken: true,
    create: { code: 'DEMO_TYPE' },
    update: { code: 'DEMO_EDITED' },
  },
  {
    path: '/baskets',
    label: 'Kosarak',
    keys: ['id'],
    requiresToken: true,
    create: { userId: 2, progress: 'STARTED', paidAt: null },
  },
  {
    path: '/basket-products',
    label: 'Kosártételek',
    keys: ['basketId', 'productId'],
    requiresToken: true,
    create: { basketId: 1, productId: 100, quantity: 1, unitPrice: null },
    update: { quantity: 2, unitPrice: null },
  },
  {
    path: '/basket-progress',
    label: 'Kosárállapotok',
    keys: ['code'],
    requiresToken: true,
    create: { code: 'DEMO_PROGRESS' },
    update: { code: 'DEMO_REVIEWED' },
  },
];

export const actions = {
  list:    { label: 'Lista (GET)',        method: 'GET',    item: false, body: false },
  read:    { label: 'Lekérés (GET)',      method: 'GET',    item: true,  body: false },
  create:  { label: 'Létrehozás (POST)', method: 'POST',   item: false, body: true },
  replace: { label: 'Csere (PUT)',       method: 'PUT',    item: true,  body: true },
  update:  { label: 'Módosítás (PATCH)', method: 'PATCH',  item: true,  body: true },
  delete:  { label: 'Törlés (DELETE)',   method: 'DELETE', item: true,  body: false },
} as const;

export type Action = keyof typeof actions;

export function bodyExample(resource: Resource, action: Action) {
  if (!actions[action].body) {
    return '';
  }
  if (action === 'create') {
    return JSON.stringify(resource.create, null, 2);
  }

  const updatedFields = resource.update ?? resource.create;
  const example = action === 'update' ? Object.fromEntries(Object.entries(updatedFields).slice(0, 1)) : updatedFields;
  return JSON.stringify(example, null, 2);
}

export function sendCrudRequest(action: Action, path: string, token: string, body?: unknown) {
  const client = new HttpClient(API_BASE_URL, token ? { Authorization: `Bearer ${token}` } : {});
  switch (actions[action].method) {
    case 'GET': return client.get<ApiResponse<unknown>>(path);
    case 'POST': return client.post<ApiResponse<unknown>>(path, body);
    case 'PUT': return client.put<ApiResponse<unknown>>(path, body);
    case 'PATCH': return client.patch<ApiResponse<unknown>>(path, body);
    case 'DELETE': return client.delete(path);
  }
}
