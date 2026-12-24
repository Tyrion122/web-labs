import { after, test } from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import app from '../src/app.js';

const server = app.listen(0, '127.0.0.1');
await once(server, 'listening');
after(() => server.close());
const base = 'http://127.0.0.1:' + server.address().port + '/api/sensors';
const park = { name: 'Сенсор Парк', district: 'Галицький', noiseLevel: 54, status: 'active' };

async function request(path = '', method = 'GET', status = 200, data) {
  const response = await fetch(base + path, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: typeof data === 'string' ? data : JSON.stringify(data)
  });
  assert.equal(response.status, status);
  if (status === 204) return assert.equal(await response.text(), '');
  return response.json();
}

test('Початкові дані та статистика', async () => {
  assert.equal((await request()).length, 5);
  assert.equal((await request('/1')).name, 'Сенсор Центр');
  assert.deepEqual(await request('/stats'), { total: 5, active: 4, inactive: 1, averageNoiseLevel: 66.4 });
});

for (const [path, ids] of [
  ['/active', [1, 2, 4, 5]],
  ['/critical', [1, 4]],
  ['/district/Сихівський', [2, 5]],
  ['?status=inactive', [3]],
  ['?district=Галицький', [1]],
  ['?district=Сихівський&status=active', [2, 5]],
  ['?district=Сихівський&status=inactive', []]
]) {
  test(path, async () => assert.deepEqual((await request(path)).map(s => s.id), ids));
}

test('Некоректні й відсутні ID', async () => {
  for (const method of ['GET', 'PUT', 'DELETE']) {
    for (const id of ['abc', '0', '-1', '1.2', '1e2']) {
      assert.equal((await request('/' + id, method, 400)).message, 'Invalid sensor ID');
    }
    assert.equal((await request('/999', method, 404)).message, 'Sensor not found');
  }
});

test('Помилки JSON та полів', async () => {
  assert.equal((await request('', 'POST', 400, '{')).message, 'Invalid JSON');
  for (const invalid of [{ name: ' ' }, { district: '' }, { noiseLevel: -1 }, { noiseLevel: 150 }, { noiseLevel: '70' }, { status: 'unknown' }]) {
    assert.equal((await request('', 'POST', 400, { ...park, ...invalid })).message, 'Invalid sensor data');
  }
  const original = await request('/1');
  await request('/1', 'PUT', 400, { status: 'active' });
  assert.deepEqual(await request('/1'), original);
});

test('Повний цикл CRUD та незмінний ID', async () => {
  const created = await request('', 'POST', 201, { ...park, id: 100, name: ' Сенсор Парк ' });
  assert.deepEqual(created, { ...park, id: 6 });
  assert.deepEqual(await request('/6'), created);
  const updated = { name: 'Сенсор Парк Оновлений', district: 'Личаківський', noiseLevel: 63, status: 'inactive' };
  assert.deepEqual(await request('/6', 'PUT', 200, { ...updated, id: 77 }), { ...updated, id: 6 });
  assert.equal((await request('/stats')).inactive, 2);
  await request('/6', 'DELETE', 204);
  await request('/6', 'GET', 404);
});

test('Межі 0 і 120, відсутність повторного ID', async () => {
  const item = await request('', 'POST', 201, { ...park, noiseLevel: 0 });
  assert.equal(item.id, 7);
  await request('/7', 'PUT', 200, { ...park, noiseLevel: 120 });
  await request('/7', 'DELETE', 204);
});

test('Статистика порожнього масиву', async () => {
  for (const sensor of await request()) await request('/' + sensor.id, 'DELETE', 204);
  assert.deepEqual(await request('/stats'), { total: 0, active: 0, inactive: 0, averageNoiseLevel: 0 });
});
