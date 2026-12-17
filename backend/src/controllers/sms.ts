import { z } from 'zod';
import { FastifyRequest, FastifyReply } from 'fastify';
import prisma from '../models/index.js';
import { sendSms, getSmsHistory } from '../services/twilio.js';
import { success, error } from '../utils/response.js';
import config from '../config/index.js';

const sendSmsSchema = z.object({
  credentialId: z.string(),
  to: z.string().min(1),
  body: z.string().min(1).max(1600),
});

export async function sendSmsHandler(request: FastifyRequest, reply: FastifyReply) {
  const parsed = sendSmsSchema.parse(request.body);

  const user = await prisma.user.findUnique({
    where: { id: request.user.id },
  });

  if (!user) {
    return reply.status(404).send(error('User not found'));
  }

  if (user.credits < config.COSTS.SMS_PER_UNIT) {
    return reply.status(400).send(error('Insufficient credits'));
  }

  try {
    const result = await sendSms(
      request.user.id,
      parsed.credentialId,
      parsed.to,
      parsed.body
    );

    return reply.send(success(result, 'SMS sent successfully'));
  } catch (err: any) {
    return reply.status(400).send(error(err.message));
  }
}

export async function getSmsHistoryHandler(request: FastifyRequest, reply: FastifyReply) {
  const history = await getSmsHistory(request.user.id);

  return reply.send(success(history));
}