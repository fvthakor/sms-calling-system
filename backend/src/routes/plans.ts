import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { getPlans, createPlan, updatePlan, deletePlan } from '../controllers/plans.js';
import { authMiddleware, superadminMiddleware } from '../middleware/auth.js';

export async function plansRoutes(fastify: FastifyInstance) {
  fastify.get('/plans', { preHandler: [authMiddleware, superadminMiddleware] }, getPlans);
  fastify.post('/plans', { preHandler: [authMiddleware, superadminMiddleware] }, createPlan);
  fastify.put('/plans/:id', { preHandler: [authMiddleware, superadminMiddleware] }, updatePlan);
  fastify.delete('/plans/:id', { preHandler: [authMiddleware, superadminMiddleware] }, deletePlan);
}