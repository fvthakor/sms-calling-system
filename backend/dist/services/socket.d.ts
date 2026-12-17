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
export declare function setupSocketIO(fastify: FastifyInstance, httpServer: HttpServer): Server<import("socket.io").DefaultEventsMap, import("socket.io").DefaultEventsMap, import("socket.io").DefaultEventsMap, any>;
export declare function emitCallStatus(io: Server, callSid: string, status: CallRoom['status']): void;
export declare function emitCallEnded(io: Server, callSid: string, duration: number): void;
export declare function createCallRoom(callSid: string, userId: string): void;
export declare function getCallRoom(callSid: string): CallRoom | undefined;
export {};
//# sourceMappingURL=socket.d.ts.map