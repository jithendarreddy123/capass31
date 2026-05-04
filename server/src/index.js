import dotenv from 'dotenv';
import { createApp } from './app.js';
import { ensureSchema, pool } from './db.js';

dotenv.config();

const port = Number(process.env.PORT || 5000);

await ensureSchema();

createApp(pool).listen(port, () => {
  console.log(`API listening on port ${port}`);
});
