import { randomUUID } from 'node:crypto';
import { execSync } from 'node:child_process';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
const schemaId = randomUUID();

beforeAll(() => {
  const url = new URL(process.env.DATABASE_URL!);

  url.searchParams.set('schema', schemaId);

  const databaseURL = url.toString();
  process.env.DATABASE_URL = databaseURL;

  execSync('npx prisma migrate deploy');
});

afterAll(async () => {
  await prisma.$executeRawUnsafe(`DROP SCHEMA IF EXISTS "${schemaId}" CASCADE`);
  await prisma.$disconnect();
});
