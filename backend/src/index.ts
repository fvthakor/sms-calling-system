import Fastify, { FastifyRequest, FastifyReply } from 'fastify';
import cors from '@fastify/cors';
import fastifyJwt from '@fastify/jwt';
import { createServer } from 'http';
import config from './config/index.js';
import prisma from './models/index.js';
import { authRoutes } from './routes/auth.js';
import { plansRoutes } from './routes/plans.js';
import { credentialsRoutes } from './routes/credentials.js';
import { smsRoutes } from './routes/sms.js';
import { callsRoutes } from './routes/calls.js';
import { creditsRoutes } from './routes/credits.js';
import { usageRoutes } from './routes/usage.js';

const app = Fastify({
  logger: true,
});

async function start() {
  try {
    await app.register(cors, {
      origin: config.FRONTEND_URL,
      credentials: true,
    });

    await app.register(fastifyJwt, {
      secret: config.JWT_SECRET,
      sign: {
        expiresIn: config.JWT_EXPIRES_IN,
      },
    });

    await app.register(authRoutes, { prefix: '/api/auth' });
    await app.register(plansRoutes, { prefix: '/api' });
    await app.register(credentialsRoutes, { prefix: '/api' });
    await app.register(smsRoutes, { prefix: '/api' });
    await app.register(callsRoutes, { prefix: '/api' });
    await app.register(creditsRoutes, { prefix: '/api' });
    await app.register(usageRoutes, { prefix: '/api' });

    app.get('/health', async () => {
      return { status: 'ok', timestamp: new Date().toISOString() };
    });

    await prisma.$connect();
    console.log('Database connected');

    await app.listen({ port: config.PORT, host: '0.0.0.0' });
    console.log(`Server running on port ${config.PORT}`);
  } catch (err) {
    app.log.error(err);
    process.exit(1);
  }
}

start();