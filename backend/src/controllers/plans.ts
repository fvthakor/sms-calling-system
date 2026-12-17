import { z } from 'zod';
import { FastifyRequest, FastifyReply } from 'fastify';
import prisma from '../models/index.js';
import { success, error } from '../utils/response.js';

const planSchema = z.object({
  name: z.string().min(1),
  description: z.string().optional(),
  smsLimit: z.number().int().min(0).default(0),
  callLimit: z.number().int().min(0).default(0),
  price: z.number().min(0).default(0),
  isActive: z.boolean().default(true),
});

const updatePlanSchema = planSchema.partial();

export async function getPlans(request: FastifyRequest, reply: FastifyReply) {
  const plans = await prisma.plan.findMany({
    orderBy: { createdAt: 'desc' },
  });

  return reply.send(success(plans));
}

export async function createPlan(request: FastifyRequest, reply: FastifyReply) {
  const parsed = planSchema.parse(request.body);

  const plan = await prisma.plan.create({
    data: parsed,
  });

  return reply.status(201).send(success(plan, 'Plan created'));
}

export async function updatePlan(request: FastifyRequest, reply: FastifyReply) {
  const { id } = request.params as { id: string };
  const parsed = updatePlanSchema.parse(request.body);

  const existing = await prisma.plan.findUnique({
    where: { id },
  });

  if (!existing) {
    return reply.status(404).send(error('Plan not found'));
  }

  const plan = await prisma.plan.update({
    where: { id },
    data: parsed,
  });

  return reply.send(success(plan, 'Plan updated'));
}

export async function deletePlan(request: FastifyRequest, reply: FastifyReply) {
  const { id } = request.params as { id: string };

  const existing = await prisma.plan.findUnique({
    where: { id },
  });

  if (!existing) {
    return reply.status(404).send(error('Plan not found'));
  }

  await prisma.plan.delete({
    where: { id },
  });

  return reply.send(success(null, 'Plan deleted'));
}