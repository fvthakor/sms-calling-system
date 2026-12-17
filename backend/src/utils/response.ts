export function success<T>(data: T, message = 'Success') {
  return {
    success: true,
    message,
    data,
  };
}

export function error(message: string, statusCode = 400) {
  return {
    success: false,
    message,
    statusCode,
  };
}