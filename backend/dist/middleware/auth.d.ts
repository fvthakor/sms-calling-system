import { FastifyRequest, FastifyReply } from 'fastify';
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
export declare function authMiddleware(request: FastifyRequest, reply: FastifyReply): Promise<void>;
export declare function superadminMiddleware(request: FastifyRequest, reply: FastifyReply): Promise<undefined>;
//# sourceMappingURL=auth.d.ts.map