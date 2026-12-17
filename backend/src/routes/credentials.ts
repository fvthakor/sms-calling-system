import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { 
  getCredentials, 
  createCredential, 
  updateCredential, 
  deleteCredential 
} from '../controllers/credentials.js';
import { authMiddleware } from '../middleware/auth.js';

export async function credentialsRoutes(fastify: FastifyInstance) {
  fastify.get('/credentials', { preHandler: authMiddleware }, getCredentials);
  fastify.post('/credentials', { preHandler: authMiddleware }, createCredential);
  fastify.put('/credentials/:id', { preHandler: authMiddleware }, updateCredential);
  fastify.delete('/credentials/:id', { preHandler: authMiddleware }, deleteCredential);
}