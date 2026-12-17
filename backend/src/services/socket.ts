import { Server } from 'socket.io';
import type { FastifyInstance } from 'fastify';
import type { Server as HttpServer } from 'http';

interface CallRoom {
  callSid: string;
  userId: string;
  status: 'initiated' | 'in-progress' | 'ended';
  duration?: number;
  startedAt?: Date;
  endedAt?: Date;
}

const activeCalls = new Map<string, CallRoom>();

export function setupSocketIO(fastify: FastifyInstance, httpServer: HttpServer) {
  const io = new Server(httpServer, {
    cors: {
      origin: '*',
      methods: ['GET', 'POST'],
    },
  });

  io.on('connection', (socket) => {
    console.log('Client connected:', socket.id);

    socket.on('call:join', (data: { callId: string; userId: string }) => {
      socket.join(data.callId);
      const call = activeCalls.get(data.callId);
      if (call) {
        io.to(data.callId).emit('call:status', {
          callId: data.callId,
          status: call.status,
        });
      }
    });

    socket.on('call:leave', (data: { callId: string }) => {
      socket.leave(data.callId);
    });

    socket.on('disconnect', () => {
      console.log('Client disconnected:', socket.id);
    });
  });

  return io;
}

export function emitCallStatus(io: Server, callSid: string, status: CallRoom['status']) {
  const call = activeCalls.get(callSid);
  if (call) {
    call.status = status;
    if (status === 'initiated' || status === 'in-progress') {
      call.startedAt = new Date();
    }
    if (status === 'ended') {
      call.endedAt = new Date();
      call.duration = call.startedAt 
        ? Math.round((call.endedAt.getTime() - call.startedAt.getTime()) / 1000)
        : 0;
    }
    io.to(callSid).emit('call:status', { callSid, status });
  }
}

export function emitCallEnded(io: Server, callSid: string, duration: number) {
  activeCalls.delete(callSid);
  io.to(callSid).emit('call:ended', { callSid, duration });
}

export function createCallRoom(callSid: string, userId: string) {
  activeCalls.set(callSid, {
    callSid,
    userId,
    status: 'initiated',
  });
}

export function getCallRoom(callSid: string) {
  return activeCalls.get(callSid);
}