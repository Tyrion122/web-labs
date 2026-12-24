import test from 'node:test';
import assert from 'node:assert/strict';
import Sensor from '../src/models/sensor.model.js';
import { parseQuery } from '../src/controllers/query.js';
import data from '../data/sensors.json' with { type: 'json' };

test('30 документів і 5 міст', async () => {
  assert.equal(new Set(data.map(s => s.name)).size, 30);
  assert.equal(new Set(data.map(s => s.location)).size, 5);
  await Promise.all(data.map(s => new Sensor(s).validate()));
});

test('Початковий стан та ObjectId', () => {
  const sensor = new Sensor({ name: 'Demo', location: 'Львів', batteryLevel: 50, noiseLevel: 45 });
  assert.equal(sensor.status, 'active');
  assert.equal(sensor.isOnline, true);
  assert.equal(sensor.toJSON().id, String(sensor._id));
});

test('Обмеження моделі', async () => {
  for (const patch of [{ name: ' ' }, { status: 'bad' }, { batteryLevel: 101 }, { noiseLevel: -1 }]) {
    await assert.rejects(new Sensor({ ...data[0], ...patch }).validate());
  }
});

test('Діапазон і сторінка', () => {
  const q = parseQuery({ page: '2', limit: '10', minBattery: '20', maxBattery: '80', isOnline: 'false' });
  assert.equal(q.skip, 10);
  assert.equal(q.filter.isOnline, false);
  assert.deepEqual(q.filter.batteryLevel, { $gte: 20, $lte: 80 });
});

test('Некоректні параметри', () => {
  for (const q of [{ limit: '101' }, { isOnline: '0' }, { status: 'bad' }, { minNoise: '70', maxNoise: '40' }]) {
    assert.throws(() => parseQuery(q), { status: 400 });
  }
});
