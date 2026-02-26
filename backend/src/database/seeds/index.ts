import { seedBusinesses } from './businesses.seed';

seedBusinesses().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
