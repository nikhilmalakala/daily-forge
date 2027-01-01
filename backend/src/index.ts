import { createApp } from './app';
import { connectDb } from './config/db';
import { env } from './config/env';
async function main() {
  await connectDb(env.mongoUri);
  createApp().listen(env.port, () => console.log(`Daily Forge API on :${env.port} — Forge Your Life. Earn Your Power.`));
}
main().catch((err) => { console.error(err); process.exit(1); });
