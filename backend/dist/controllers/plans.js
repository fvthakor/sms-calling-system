"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getPlans = getPlans;
exports.createPlan = createPlan;
exports.updatePlan = updatePlan;
exports.deletePlan = deletePlan;
const zod_1 = require("zod");
const index_js_1 = __importDefault(require("../models/index.js"));
const response_js_1 = require("../utils/response.js");
const planSchema = zod_1.z.object({
    name: zod_1.z.string().min(1),
    description: zod_1.z.string().optional(),
    smsLimit: zod_1.z.number().int().min(0).default(0),
    callLimit: zod_1.z.number().int().min(0).default(0),
    price: zod_1.z.number().min(0).default(0),
    isActive: zod_1.z.boolean().default(true),
});
const updatePlanSchema = planSchema.partial();
async function getPlans(request, reply) {
    const plans = await index_js_1.default.plan.findMany({
        orderBy: { createdAt: 'desc' },
    });
    return reply.send((0, response_js_1.success)(plans));
}
async function createPlan(request, reply) {
    const parsed = planSchema.parse(request.body);
    const plan = await index_js_1.default.plan.create({
        data: parsed,
    });
    return reply.status(201).send((0, response_js_1.success)(plan, 'Plan created'));
}
async function updatePlan(request, reply) {
    const { id } = request.params;
    const parsed = updatePlanSchema.parse(request.body);
    const existing = await index_js_1.default.plan.findUnique({
        where: { id },
    });
    if (!existing) {
        return reply.status(404).send((0, response_js_1.error)('Plan not found'));
    }
    const plan = await index_js_1.default.plan.update({
        where: { id },
        data: parsed,
    });
    return reply.send((0, response_js_1.success)(plan, 'Plan updated'));
}
async function deletePlan(request, reply) {
    const { id } = request.params;
    const existing = await index_js_1.default.plan.findUnique({
        where: { id },
    });
    if (!existing) {
        return reply.status(404).send((0, response_js_1.error)('Plan not found'));
    }
    await index_js_1.default.plan.delete({
        where: { id },
    });
    return reply.send((0, response_js_1.success)(null, 'Plan deleted'));
}
//# sourceMappingURL=plans.js.map