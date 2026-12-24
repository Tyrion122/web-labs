import Sensor from '../src/models/sensor.model.js';
import data from '../data/sensors.json' with { type: 'json' };

export default async function seed(reset = false) {
  const names = data.map(sensor => sensor.name);
  if (names.length !== 30 || new Set(names).size !== 30 ||
      !names.every(name => /^Sensor-0(0[1-9]|[12][0-9]|30)$/.test(name))) {
    throw new Error('Invalid demo names');
  }
  await Promise.all(data.map(sensor => new Sensor(sensor).validate()));
  if (reset) await Sensor.deleteMany({ name: { $in: names } });
  await Sensor.insertMany(data);
  console.log('Inserted 30 demo sensors');
}
