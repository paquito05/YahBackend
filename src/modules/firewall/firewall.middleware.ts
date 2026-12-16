import { Injectable, NestMiddleware } from '@nestjs/common';
import { NextFunction, Request, Response } from 'express';
import { FirewallService } from './firewall.service';

@Injectable()
export class FirewallMiddleware implements NestMiddleware {
  constructor(private readonly firewallService: FirewallService) {}

  use(req: Request, res: Response, next: NextFunction): void {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('X-Firewall-Protected', 'POS-YAH-WAF');

    const forwardedFor = req.headers['x-forwarded-for'];
    const firstForwardedIp = Array.isArray(forwardedFor)
      ? forwardedFor[0]
      : typeof forwardedFor === 'string'
        ? forwardedFor.split(',')[0]
        : '';

    const clientIp =
      firstForwardedIp.trim() ||
      req.ip ||
      req.socket?.remoteAddress ||
      'unknown';

    const verdict = this.firewallService.inspectRequest({
      ip: clientIp,
      method: req.method,
      url: req.originalUrl || req.url,
      userAgent: req.headers['user-agent'],
      query: req.query,
      body: req.body,
    });

    if (!verdict.allowed) {
      res.status(403).json({
        data: null,
        message: `Solicitud bloqueada por el Firewall (${verdict.category}): ${verdict.reason}`,
        success: false,
        timestamp: new Date().toISOString(),
      });
      return;
    }

    next();
  }
}
