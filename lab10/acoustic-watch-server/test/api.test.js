import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import sensors from '../src/data/sensors.js';

let server;
let base;

before(async () => {
  server = spawn(process.execPath, ['src/server.js'], {
    env: { ...process.env, PORT: '0' },
    stdio: ['ignore', 'pipe', 'inherit']
  });
  const [data] = await once(server.stdout, 'data', { signal: AbortSignal.timeout(5000) });
  const port = data.toString().trim().split(' ').at(-1);
  base = 'http://127.0.0.1:' + port;
});

after(() => server.kill());

async function get(path, status = 200) {
  const response = await fetch(base + path);
  assert.equal(response.status, status);
  assert.match(response.headers.get('content-type'), /application\/json/);
  return response.json();
}

test('Сервер працює', async () => {
  assert.deepEqual(await get('/'), { message: 'Acoustic Watch API is running' });
});

test('П’ять датчиків', async () => {
  const data = await get('/api/sensors');
  assert.equal(data.length, 5);
  assert.deepEqual(data, sensors);
});

test('Датчик за номером', async () => {
  assert.deepEqual(await get('/api/sensors/1'), sensors[0]);
});

test('Невідомий датчик', async () => {
  assert.deepEqual(await get('/api/sensors/999', 404), { message: 'Sensor not found' });
});

for (const [path, ids] of [
  ['active', [1, 2, 4, 5]],
  ['critical', [1, 4]],
  ['district/Сихівський', [2, 5]],
  ['district/Франківський', []]
]) {
  test(path, async () => {
    const data = await get('/api/sensors/' + path);
    assert.deepEqual(data.map(sensor => sensor.id), ids);
  });
}

test('Показники моніторингу', async () => {
  assert.deepEqual(await get('/api/sensors/stats'), {
    total: 5, active: 4, inactive: 1, criticalActive: 2, averageNoise: 68.5
  });
});
