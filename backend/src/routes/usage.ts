import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { 
  getUsage, 
  getUsageHistory, 
  getAllUsage, 
  getAllUsers 
} from '../controllers/usage.js';
import { authMiddleware, superadminMiddleware } from '../middleware/auth.js';

export async function usageRoutes(fastify: FastifyInstance) {
  fastify.get('/usage', { preHandler: authMiddleware }, getUsage);
  fastify.get('/usage/history', { preHandler: authMiddleware }, getUsageHistory);
  fastify.get('/admin/usage', { preHandler: [authMiddleware, superadminMiddleware] }, getAllUsage);
  fastify.get('/admin/users', { preHandler: [authMiddleware, superadminMiddleware] }, getAllUsers);
}