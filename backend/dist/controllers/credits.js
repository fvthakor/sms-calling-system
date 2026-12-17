"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.addCredits = addCredits;
exports.getCredits = getCredits;
const zod_1 = require("zod");
const index_js_1 = __importDefault(require("../models/index.js"));
const response_js_1 = require("../utils/response.js");
const client_1 = require("@prisma/client");
const addCreditsSchema = zod_1.z.object({
    amount: zod_1.z.number().positive(),
});
async function addCredits(request, reply) {
    const parsed = addCreditsSchema.parse(request.body);
    await index_js_1.default.$transaction([
        index_js_1.default.user.update({
            where: { id: request.user.id },
            data: { credits: { increment: parsed.amount } },
        }),
        index_js_1.default.transaction.create({
            data: {
                userId: request.user.id,
                amount: parsed.amount,
                type: client_1.TransactionType.CREDIT_PURCHASE,
                status: client_1.TransactionStatus.COMPLETED,
            },
        }),
    ]);
    const user = await index_js_1.default.user.findUnique({
        where: { id: request.user.id },
    });
    return reply.send((0, response_js_1.success)({ credits: user?.credits }, 'Credits added'));
}
async function getCredits(request, reply) {
    const user = await index_js_1.default.user.findUnique({
        where: { id: request.user.id },
        include: {
            transactions: {
                orderBy: { createdAt: 'desc' },
                take: 50,
            },
        },
    });
    if (!user) {
        return reply.status(404).send((0, response_js_1.error)('User not found'));
    }
    return reply.send((0, response_js_1.success)({
        credits: user.credits,
        transactions: user.transactions,
    }));
}
//# sourceMappingURL=credits.js.map