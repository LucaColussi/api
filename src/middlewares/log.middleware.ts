import {NextFunction, Request, Response} from 'express';

export default (req: Request, res: Response, next: NextFunction) => {
    const start = Date.now();

    console.log(`[${req.method}] ${req.url} - ${req.ip} - ${new Date().toISOString()}`);

    const originalEnd = res.end;
    res.end = function (chunk?: any, encoding?: any): Response {
        const duration = Date.now() - start;
        const statusColor = res.statusCode >= 500 ? '🔴' : res.statusCode >= 400 ? '🟡' : '🟢';

        console.log(`${statusColor} [${req.method}] ${req.url} - ${res.statusCode} - ${duration}ms`);

        return originalEnd.call(this, chunk, encoding);
    };

    next();
};
