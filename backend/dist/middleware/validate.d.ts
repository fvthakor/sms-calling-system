import { z } from 'zod';
import { FastifyRequest, FastifyReply } from 'fastify';
export declare function validateBody<T extends z.ZodType>(schema: T): (request: FastifyRequest, reply: FastifyReply) => Promise<void>;
export declare function validateParams<T extends z.ZodType>(schema: T): (request: FastifyRequest, reply: FastifyReply) => Promise<void>;
export declare function validateQuery<T extends z.ZodType>(schema: T): (request: FastifyRequest, reply: FastifyReply) => Promise<void>;
//# sourceMappingURL=validate.d.ts.map