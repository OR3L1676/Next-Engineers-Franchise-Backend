import { Injectable, Logger, type NestMiddleware } from '@nestjs/common';
import type { NextFunction, Request, Response } from 'express';

// One line per API request in the terminal (and the Render logs), written when
// the response is sent:
//   [HTTP] POST /api/inquiries/contact 201 · 84ms · from http://localhost:7700
// "from" is the frontend's Origin header, handy when debugging CORS.
// Bodies and headers are never logged: form submissions hold personal data.
// CORS preflights (OPTIONS) are answered before this runs, so they don't show.
@Injectable()
export class RequestLoggerMiddleware implements NestMiddleware {
  private readonly logger = new Logger('HTTP');

  use(req: Request, res: Response, next: NextFunction) {
    const startedAt = process.hrtime.bigint();

    res.on('finish', () => {
      const ms = Number(process.hrtime.bigint() - startedAt) / 1_000_000;
      const origin = req.headers.origin ?? 'no origin';
      const line = `${req.method} ${req.originalUrl} ${res.statusCode} · ${ms.toFixed(0)}ms · from ${origin}`;

      if (res.statusCode >= 500) this.logger.error(line);
      else if (res.statusCode >= 400) this.logger.warn(line);
      else this.logger.log(line);
    });

    next();
  }
}
