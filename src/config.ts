// All settings of the application in ONE place, read and checked once at startup.
// Nothing else in the code reads process.env.
//
// Development: values come from .env (copy .env.example).
// Production (NODE_ENV=production): .env is NOT read; the server sets real
// environment variables. A variable already set in the environment always
// wins over .env.

const isProduction = process.env.NODE_ENV === 'production';

if (!isProduction) {
  try {
    process.loadEnvFile(); // does not overwrite variables that are already set
  } catch {
    // no .env: fine if the variables are set in the environment
  }
}

function required(name: string): string {
  const value = process.env[name];
  if (!value) {
    fail(isProduction
      ? `${name} is not set. Set it in the server environment.`
      : `${name} is not set. Copy .env.example to .env (see README).`);
  }
  return value!;
}

function fail(message: string): never {
  console.error(message);
  process.exit(1); // fail fast: better no server than a wrongly configured one
}

export const config = {
  isProduction,
  port: Number(process.env.PORT ?? 3000),
  dbPath: process.env.DB_PATH ?? 'dogodki.db',
  jwtSecret: required('JWT_SECRET'),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? '1h',
  // fixed "today" for the seed.json dates, e.g. 2026-10-01
  seedDate: process.env.SEED_DATE,
  // Browser origins (frontends) allowed to call the API, comma separated
  corsOrigins: (process.env.CORS_ORIGINS ?? 'http://localhost:5173')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),
};

if (config.seedDate && !/^\d{4}-\d{2}-\d{2}$/.test(config.seedDate)) {
  fail('SEED_DATE must look like 2026-10-01.');
}

if (isProduction && config.jwtSecret.length < 32) {
  fail('JWT_SECRET must be at least 32 characters in production.');
}
