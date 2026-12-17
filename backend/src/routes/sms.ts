import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { sendSmsHandler, getSmsHistoryHandler } from '../controllers/sms.js';
import { authMiddleware } from '../middleware/auth.js';

export async function smsRoutes(fastify: FastifyInstance) {
  fastify.post('/sms/send', { preHandler: authMiddleware }, sendSmsHandler);
  fastify.get('/sms/history', { preHandler: authMiddleware }, getSmsHistoryHandler);
}