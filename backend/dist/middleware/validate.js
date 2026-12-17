"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateBody = validateBody;
exports.validateParams = validateParams;
exports.validateQuery = validateQuery;
const zod_1 = require("zod");
function validateBody(schema) {
    return async (request, reply) => {
        try {
            const result = schema.parse(request.body);
            request.body = result;
        }
        catch (err) {
            if (err instanceof zod_1.z.ZodError) {
                reply.status(400).send({
                    success: false,
                    message: 'Validation error',
                    errors: err.errors,
                });
            }
        }
    };
}
function validateParams(schema) {
    return async (request, reply) => {
        try {
            const result = schema.parse(request.params);
            request.params = result;
        }
        catch (err) {
            if (err instanceof zod_1.z.ZodError) {
                reply.status(400).send({
                    success: false,
                    message: 'Validation error',
                    errors: err.errors,
                });
            }
        }
    };
}
function validateQuery(schema) {
    return async (request, reply) => {
        try {
            const result = schema.parse(request.query);
            request.query = result;
        }
        catch (err) {
            if (err instanceof zod_1.z.ZodError) {
                reply.status(400).send({
                    success: false,
                    message: 'Validation error',
                    errors: err.errors,
                });
            }
        }
    };
}
//# sourceMappingURL=validate.js.map