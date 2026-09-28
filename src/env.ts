// Loads .env into process.env before any module reads it (imported first in main.ts).
try {
  process.loadEnvFile();
} catch {
  // No .env file: use the real environment variables (e.g. on a server).
}

// Fail fast: without a secret no token can be signed or verified.
if (!process.env.JWT_SECRET) {
  console.error('JWT_SECRET is not set. Copy .env.example to .env (see README).');
  process.exit(1);
}
