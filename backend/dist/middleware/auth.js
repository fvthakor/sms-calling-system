"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.authMiddleware = authMiddleware;
exports.superadminMiddleware = superadminMiddleware;
async function authMiddleware(request, reply) {
    try {
        await request.jwtVerify();
    }
    catch (err) {
        reply.status(401).send({
            success: false,
            message: 'Unauthorized',
        });
    }
}
async function superadminMiddleware(request, reply) {
    if (request.user.role !== 'SUPERADMIN') {
        return reply.status(403).send({
            success: false,
            message: 'Forbidden - Superadmin access required',
        });
    }
}
//# sourceMappingURL=auth.js.map