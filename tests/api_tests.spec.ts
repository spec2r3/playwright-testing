import { test, expect, APIRequestContext } from '@playwright/test';
import dotenv from 'dotenv';
import { Buffer } from 'buffer';

dotenv.config();

const { API_BASE_URL } = process.env;

async function createItem(request: APIRequestContext, itemData: object) {
  const response = await request.post(`${API_BASE_URL}/items`, { data: itemData });
  expect(response.status()).toBe(201);
  return response.json();
}

async function getItem(request: APIRequestContext, itemId: number) {
  const response = await request.get(`${API_BASE_URL}/items/${itemId}`);
  expect(response.status()).toBe(200);
  return response.json();
}

async function updateItem(request: APIRequestContext, itemId: number, updatedData: object) {
  const response = await request.put(`${API_BASE_URL}/items/${itemId}`, { data: updatedData });
  expect(response.status()).toBe(200);
  return response.json();
}

async function deleteItem(request: APIRequestContext, itemId: number) {
  const response = await request.delete(`${API_BASE_URL}/items/${itemId}`);
  expect(response.status()).toBe(200);
  return response.json();
}

let itemId: number;

test.beforeEach(async ({ request }) => {
  const newItem = {
    name: 'Item',
    description: 'This item is used for testing.',
    price: 93.00,
  };
  const createdItem = await createItem(request, newItem);
  itemId = createdItem.id;
  test.info().attachments.push({
    name: 'Created Item',
    body: Buffer.from(JSON.stringify(createdItem)),
    contentType: 'application/json',
  });
});

test.afterEach(async ({ request }) => {
  await deleteItem(request, itemId);
});

test('fetch items', async ({ request }) => {
  const response = await request.get(`${API_BASE_URL}/items`);
  expect(response.status()).toBe(200);
  const data = await response.json();
  expect(Array.isArray(data)).toBe(true);
  expect(data[0]).toHaveProperty('id');
});

test('create item', async ({ request }) => {
  const newItem = {
    name: 'New Item',
    description: 'A brand new item',
    price: 69.69,
  };
  const createdItem = await createItem(request, newItem);
  expect(createdItem).toHaveProperty('id');
  expect(createdItem.name).toBe(newItem.name);
  await deleteItem(request, createdItem.id);
});

test('update item', async ({ request }) => {
  const updatedItem = {
    name: 'Updated Item',
    description: 'An updated item description',
    price: 89.99,
  };
  const updatedData = await updateItem(request, itemId, updatedItem);
  expect(updatedData.name).toBe(updatedItem.name);
  expect(updatedData.price).toBe(updatedItem.price);
});

test('fetch single item', async ({ request }) => {
  const fetchedItem = await getItem(request, itemId);
  expect(fetchedItem.id).toBe(itemId);
  expect(fetchedItem.name).toBe('Temporary Item');
});

test('delete item', async ({ request }) => {
  const response = await deleteItem(request, itemId);
  expect(response).toHaveProperty('message', 'Item deleted');
});