import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { addCredits, getCredits } from '../controllers/credits.js';
import { authMiddleware } from '../middleware/auth.js';

export async function creditsRoutes(fastify: FastifyInstance) {
  fastify.post('/credits/add', { preHandler: authMiddleware }, addCredits);
  fastify.get('/credits', { preHandler: authMiddleware }, getCredits);
}