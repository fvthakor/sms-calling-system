import { z } from 'zod';
import { FastifyRequest, FastifyReply } from 'fastify';
import prisma from '../models/index.js';
import { initiateCall, endCall, getCallHistory } from '../services/twilio.js';
import { success, error } from '../utils/response.js';
import config from '../config/index.js';

const initiateCallSchema = z.object({
  credentialId: z.string(),
  to: z.string().min(1),
});

const endCallSchema = z.object({
  callSid: z.string(),
  duration: z.number().positive(),
});

export async function initiateCallHandler(request: FastifyRequest, reply: FastifyReply) {
  const parsed = initiateCallSchema.parse(request.body);

  const user = await prisma.user.findUnique({
    where: { id: request.user.id },
  });

  if (!user) {
    return reply.status(404).send(error('User not found'));
  }

  if (user.credits < config.COSTS.CALL_PER_MINUTE) {
    return reply.status(400).send(error('Insufficient credits'));
  }

  try {
    const result = await initiateCall(
      request.user.id,
      parsed.credentialId,
      parsed.to
    );

    return reply.send(success(result, 'Call initiated'));
  } catch (err: any) {
    return reply.status(400).send(error(err.message));
  }
}

export async function endCallHandler(request: FastifyRequest, reply: FastifyReply) {
  const parsed = endCallSchema.parse(request.body);

  try {
    const result = await endCall(
      request.user.id,
      parsed.callSid,
      parsed.duration
    );

    return reply.send(success(result, 'Call ended'));
  } catch (err: any) {
    return reply.status(400).send(error(err.message));
  }
}

export async function getCallHistoryHandler(request: FastifyRequest, reply: FastifyReply) {
  const history = await getCallHistory(request.user.id);

  return reply.send(success(history));
}