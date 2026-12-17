"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getUsage = getUsage;
exports.getUsageHistory = getUsageHistory;
exports.getAllUsage = getAllUsage;
exports.getAllUsers = getAllUsers;
const zod_1 = require("zod");
const index_js_1 = __importDefault(require("../models/index.js"));
const response_js_1 = require("../utils/response.js");
const client_1 = require("@prisma/client");
const getUsageSchema = zod_1.z.object({
    startDate: zod_1.z.string().optional(),
    endDate: zod_1.z.string().optional(),
});
async function getUsage(request, reply) {
    const query = request.query;
    const where = { userId: request.user.id };
    if (query.startDate || query.endDate) {
        where.createdAt = {};
        if (query.startDate) {
            where.createdAt.gte = new Date(query.startDate);
        }
        if (query.endDate) {
            where.createdAt.lte = new Date(query.endDate);
        }
    }
    const usage = await index_js_1.default.usageLog.findMany({
        where,
        orderBy: { createdAt: 'desc' },
    });
    const stats = {
        totalSms: 0,
        totalCalls: 0,
        smsCost: 0,
        callCost: 0,
    };
    usage.forEach(log => {
        if (log.type === client_1.UsageType.SMS) {
            stats.totalSms += log.amount;
            stats.smsCost += log.cost;
        }
        else {
            stats.totalCalls += log.amount;
            stats.callCost += log.cost;
        }
    });
    return reply.send((0, response_js_1.success)({
        stats,
        usage: usage.slice(0, 50),
    }));
}
async function getUsageHistory(request, reply) {
    const usage = await index_js_1.default.usageLog.findMany({
        where: { userId: request.user.id },
        orderBy: { createdAt: 'desc' },
    });
    return reply.send((0, response_js_1.success)(usage));
}
async function getAllUsage(request, reply) {
    const query = request.query;
    const where = {};
    if (query.startDate || query.endDate) {
        where.createdAt = {};
        if (query.startDate) {
            where.createdAt.gte = new Date(query.startDate);
        }
        if (query.endDate) {
            where.createdAt.lte = new Date(query.endDate);
        }
    }
    const usage = await index_js_1.default.usageLog.findMany({
        where,
        include: { user: { select: { id: true, email: true, name: true } } },
        orderBy: { createdAt: 'desc' },
        take: 100,
    });
    const users = await index_js_1.default.user.findMany({
        select: { id: true, email: true, name: true, credits: true },
    });
    const stats = {
        totalUsers: users.length,
        totalSms: 0,
        totalCalls: 0,
        smsCost: 0,
        callCost: 0,
    };
    usage.forEach(log => {
        if (log.type === client_1.UsageType.SMS) {
            stats.totalSms += log.amount;
            stats.smsCost += log.cost;
        }
        else {
            stats.totalCalls += log.amount;
            stats.callCost += log.cost;
        }
    });
    return reply.send((0, response_js_1.success)({
        stats,
        usage,
        users,
    }));
}
async function getAllUsers(request, reply) {
    const users = await index_js_1.default.user.findMany({
        include: { plan: true },
        orderBy: { createdAt: 'desc' },
    });
    return reply.send((0, response_js_1.success)(users));
}
//# sourceMappingURL=usage.js.map