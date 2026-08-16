import { Injectable, NestMiddleware } from '@nestjs/common';
import { NextFunction, Request, Response } from 'express';
import { colorDuration, colorMethod, colorStatus, gray, reset } from '../logger/ansi';

@Injectable()
export class RequestLoggerMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction): void {
    const start = process.hrtime.bigint();
    const { method, originalUrl } = req;

    res.on('finish', () => {
      const durationMs = Number(process.hrtime.bigint() - start) / 1_000_000;
      const time = new Date().toLocaleTimeString();

      const line = [
        `${gray}${time}${reset}`,
        colorMethod(method),
        originalUrl,
        colorStatus(res.statusCode),
        colorDuration(durationMs),
      ].join('  ');

      // eslint-disable-next-line no-console
      console.log(line);
    });

    next();
  }
}
