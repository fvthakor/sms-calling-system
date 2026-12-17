import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { register, login, getMe } from '../controllers/auth.js';
import { authMiddleware } from '../middleware/auth.js';

export async function authRoutes(fastify: FastifyInstance) {
  fastify.post('/register', register);
  fastify.post('/login', login);
  fastify.get('/me', { preHandler: authMiddleware }, getMe);
}