export declare function success<T>(data: T, message?: string): {
    success: boolean;
    message: string;
    data: T;
};
export declare function error(message: string, statusCode?: number): {
    success: boolean;
    message: string;
    statusCode: number;
};
//# sourceMappingURL=response.d.ts.map