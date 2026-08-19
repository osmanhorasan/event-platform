import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';

@Injectable()
export class LoggingMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction) {
    const start = Date.now();
    const { method, originalUrl } = req;
    const requestId = req['requestId'] || 'unknown';

    res.on('finish', () => {
      const duration = Date.now() - start;
      const status = res.statusCode;
      const level = status >= 500 ? 'error' : status >= 400 ? 'warn' : 'info';
      const userId = (req as any).user?.id || null;

      const log = {
        timestamp: new Date().toISOString(),
        level,
        requestId,
        method,
        url: originalUrl,
        status,
        duration: `${duration}ms`,
        userId,
        ip: req.ip,
        userAgent: req.get('user-agent'),
      };

      if (level === 'error') {
        console.error(JSON.stringify(log));
      } else if (level === 'warn') {
        console.warn(JSON.stringify(log));
      } else {
        console.log(JSON.stringify(log));
      }
    });

    next();
  }
}
