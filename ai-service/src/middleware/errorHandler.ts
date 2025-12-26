import { Request, Response, NextFunction } from "express";

export interface AppError extends Error {
    statusCode?: number;
    status?: string;
}

export const errorHandler = (
    err: AppError,
    req: Request,
    res: Response,
    next: NextFunction
) => {
    let statusCode = err.statusCode || 500;
    const status = err.status || "error";

    // Xử lý rate limit error - trả về 429 thay vì 500
    if (
        err.message?.includes("rate limit") ||
        err.message?.includes("rate limited")
    ) {
        statusCode = 429; // Too Many Requests
    }

    res.status(statusCode).json({
        status,
        message: err.message || "Internal server error",
        ...(statusCode === 429 && {
            retryAfter: 60, // Suggest retry after 60 seconds
            tip: "Vui lòng đợi 1 phút trước khi thử lại.",
        }),
        ...(process.env.NODE_ENV === "development" && { stack: err.stack }),
    });
};
