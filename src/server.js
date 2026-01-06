import dotenv from 'dotenv';
import { createApp } from './app.js';
import { connectDB } from './config/db.js';

dotenv.config();

const PORT = process.env.PORT || 5000;

async function boot() {
  await connectDB(process.env.MONGO_URI);
  const app = createApp();
  app.listen(PORT, () => console.log(`[server] listening on http://localhost:${PORT}`));
}

boot().catch((err) => {
  console.error(err);
  process.exit(1);
});
