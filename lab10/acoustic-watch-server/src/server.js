import express from 'express';
import sensors from './data/sensors.js';

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

app.get('/', (req, res) => {
  res.json({ message: 'Acoustic Watch API is running' });
});

app.get('/api/sensors', (req, res) => {
  res.json(sensors);
});

app.get('/api/sensors/active', (req, res) => {
  res.json(sensors.filter(sensor => sensor.status === 'active'));
});

app.get('/api/sensors/critical', (req, res) => {
  res.json(sensors.filter(sensor => sensor.noiseLevel > 70));
});

app.get('/api/sensors/district/:district', (req, res) => {
  const district = req.params.district.trim().toLowerCase();
  res.json(sensors.filter(sensor => sensor.district.toLowerCase() === district));
});

app.get('/api/sensors/stats', (req, res) => {
  const active = sensors.filter(sensor => sensor.status === 'active');
  const totalNoise = active.reduce((sum, sensor) => sum + sensor.noiseLevel, 0);

  res.json({
    total: sensors.length,
    active: active.length,
    inactive: sensors.length - active.length,
    criticalActive: active.filter(sensor => sensor.noiseLevel > 70).length,
    averageNoise: active.length ? totalNoise / active.length : null
  });
});

app.get('/api/sensors/:id', (req, res) => {
  const sensorId = Number(req.params.id);
  const sensor = sensors.find((item) => item.id === sensorId);

  if (!sensor) {
    return res.status(404).json({ message: 'Sensor not found' });
  }

  res.json(sensor);
});

app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

app.use((error, req, res, next) => {
  if (error.status === 400) {
    return res.status(400).json({ message: 'Bad request' });
  }
  res.status(500).json({ message: 'Internal server error' });
});

const server = app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server is running on port ${server.address().port}`);
});
