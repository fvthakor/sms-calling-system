import { z } from 'zod';
import { FastifyRequest, FastifyReply } from 'fastify';

export function validateBody<T extends z.ZodType>(schema: T) {
  return async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const result = schema.parse(request.body);
      request.body = result;
    } catch (err) {
      if (err instanceof z.ZodError) {
        reply.status(400).send({
          success: false,
          message: 'Validation error',
          errors: err.errors,
        });
      }
    }
  };
}

export function validateParams<T extends z.ZodType>(schema: T) {
  return async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const result = schema.parse(request.params);
      request.params = result;
    } catch (err) {
      if (err instanceof z.ZodError) {
        reply.status(400).send({
          success: false,
          message: 'Validation error',
          errors: err.errors,
        });
      }
    }
  };
}

export function validateQuery<T extends z.ZodType>(schema: T) {
  return async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const result = schema.parse(request.query);
      request.query = result;
    } catch (err) {
      if (err instanceof z.ZodError) {
        reply.status(400).send({
          success: false,
          message: 'Validation error',
          errors: err.errors,
        });
      }
    }
  };
}