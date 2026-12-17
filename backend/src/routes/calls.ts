import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { initiateCallHandler, endCallHandler, getCallHistoryHandler } from '../controllers/calls.js';
import { authMiddleware } from '../middleware/auth.js';

export async function callsRoutes(fastify: FastifyInstance) {
  fastify.post('/calls/initiate', { preHandler: authMiddleware }, initiateCallHandler);
  fastify.post('/calls/end', { preHandler: authMiddleware }, endCallHandler);
  fastify.get('/calls/history', { preHandler: authMiddleware }, getCallHistoryHandler);
}