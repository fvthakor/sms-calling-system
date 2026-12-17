"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.setupSocketIO = setupSocketIO;
exports.emitCallStatus = emitCallStatus;
exports.emitCallEnded = emitCallEnded;
exports.createCallRoom = createCallRoom;
exports.getCallRoom = getCallRoom;
const socket_io_1 = require("socket.io");
const activeCalls = new Map();
function setupSocketIO(fastify, httpServer) {
    const io = new socket_io_1.Server(httpServer, {
        cors: {
            origin: '*',
            methods: ['GET', 'POST'],
        },
    });
    io.on('connection', (socket) => {
        console.log('Client connected:', socket.id);
        socket.on('call:join', (data) => {
            socket.join(data.callId);
            const call = activeCalls.get(data.callId);
            if (call) {
                io.to(data.callId).emit('call:status', {
                    callId: data.callId,
                    status: call.status,
                });
            }
        });
        socket.on('call:leave', (data) => {
            socket.leave(data.callId);
        });
        socket.on('disconnect', () => {
            console.log('Client disconnected:', socket.id);
        });
    });
    return io;
}
function emitCallStatus(io, callSid, status) {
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
function emitCallEnded(io, callSid, duration) {
    activeCalls.delete(callSid);
    io.to(callSid).emit('call:ended', { callSid, duration });
}
function createCallRoom(callSid, userId) {
    activeCalls.set(callSid, {
        callSid,
        userId,
        status: 'initiated',
    });
}
function getCallRoom(callSid) {
    return activeCalls.get(callSid);
}
//# sourceMappingURL=socket.js.map