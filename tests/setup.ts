import { spawn, ChildProcess } from 'child_process';
import { PrismaClient } from '@prisma/client';

const BASE_URL = 'http://localhost:3001';
let serverProcess: ChildProcess;

const prisma = new PrismaClient({
  datasources: {
    db: {
      url: 'postgresql://test_user:test_password@localhost:5433/flashcards_test',
    },
  },
});

export async function setupTestEnvironment(): Promise<void> {
  console.log('Setting up test environment...');

  // Clean database
  await prisma.review.deleteMany({});
  await prisma.card.deleteMany({});
  await prisma.deck.deleteMany({});
  await prisma.user.deleteMany({
    where: { email: { startsWith: 'test-' } },
  });

  console.log('Database cleaned.');
}

export async function startTestServer(): Promise<void> {
  return new Promise((resolve, reject) => {
    serverProcess = spawn(
      'npx',
      ['ts-node-dev', '--respawn', '--transpile-only', 'src/index.ts'],
      {
        cwd: process.cwd(),
        env: {
          ...process.env,
          NODE_ENV: 'test',
          PORT: '3001',
          DATABASE_URL: 'postgresql://test_user:test_password@localhost:5433/flashcards_test',
          REDIS_URL: 'redis://localhost:6380',
          JWT_SECRET: 'test-jwt-secret-key-for-testing',
          CORS_ORIGIN: 'http://localhost:3001',
        },
        stdio: 'pipe',
      }
    );

    serverProcess.stdout?.on('data', (data) => {
      const output = data.toString();
      if (output.includes('Server running')) {
        console.log('Test server started on port 3001');
        resolve();
      }
    });

    serverProcess.stderr?.on('data', (data) => {
      console.error('Server error:', data.toString());
    });

    setTimeout(() => {
      reject(new Error('Timeout starting server'));
    }, 30000);
  });
}

export async function stopTestServer(): Promise<void> {
  if (serverProcess) {
    serverProcess.kill();
    console.log('Test server stopped');
  }
  await prisma.$disconnect();
}

export { BASE_URL, prisma };