import 'dotenv/config';
import app from './app.js';
import connectDatabase from './config/database.js';
import Sensor from './models/sensor.model.js';
import seed from '../scripts/load-demo.js';

async function start() {
  await connectDatabase();
  await Sensor.init();
  if (process.env.SEED_ON_START === 'true' && !(await Sensor.exists({}))) {
    await seed();
  }
  const port = process.env.PORT || 3000;
  app.listen(port, '0.0.0.0', () => console.log(`HTTP port ${port}`));
}
start().catch(err => {
  console.error('Startup failed:', err.name);
  process.exit(1);
});
