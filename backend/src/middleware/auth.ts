import fastifyJwt from '@fastify/jwt';
import { FastifyRequest, FastifyReply, FastifyInstance } from 'fastify';

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: 'SUPERADMIN' | 'USER';
  credits: number;
}

declare module '@fastify/jwt' {
  interface FastifyJWT {
    payload: AuthUser;
    user: AuthUser;
  }
}

export async function authMiddleware(
  request: FastifyRequest,
  reply: FastifyReply
) {
  try {
    await request.jwtVerify();
  } catch (err) {
    reply.status(401).send({
      success: false,
      message: 'Unauthorized',
    });
  }
}

export async function superadminMiddleware(
  request: FastifyRequest,
  reply: FastifyReply
) {
  if (request.user.role !== 'SUPERADMIN') {
    return reply.status(403).send({
      success: false,
      message: 'Forbidden - Superadmin access required',
    });
  }
}