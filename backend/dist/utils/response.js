"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.success = success;
exports.error = error;
function success(data, message = 'Success') {
    return {
        success: true,
        message,
        data,
    };
}
function error(message, statusCode = 400) {
    return {
        success: false,
        message,
        statusCode,
    };
}
//# sourceMappingURL=response.js.map