import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { AppModule } from './app.module';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { ValidationPipe } from '@nestjs/common';
import { ResponseInterceptor } from './common/interceptors/response.interceptor';
import { AllExceptionsFilter } from './common/filters/http-exception.filter';
import { IoAdapter } from '@nestjs/platform-socket.io';
import { createClient } from 'redis';
import { ServerOptions } from 'socket.io';
import * as express from 'express';
import * as fs from 'fs';
import * as path from 'path';
import * as cookieParser from 'cookie-parser';
import helmet from 'helmet';
import { configureHttpRateLimits } from './common/http-rate-limit';

// 🔌 Adaptador de Redis para sincronizar los SIDs de Socket.io en producción
export class RedisIoAdapter extends IoAdapter {
  private adapterConstructor: any;

  async connectToRedis(): Promise<void> {
    const redisHost = process.env.REDIS_HOST || 'localhost';
    const redisPort = Number(process.env.REDIS_PORT ?? 6379);
    const pubClient = createClient({ socket: { host: redisHost, port: redisPort } });
    const subClient = pubClient.duplicate();

    await Promise.all([pubClient.connect(), subClient.connect()]);

    const { createAdapter } = require('@socket.io/redis-adapter');
    this.adapterConstructor = createAdapter(pubClient, subClient);
  }

  createIOServer(port: number, options?: ServerOptions): any {
    const server = super.createIOServer(port, options);
    server.adapter(this.adapterConstructor);
    return server;
  }
}

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  app.use(cookieParser());
  const isProd = process.env.NODE_ENV === 'production';
  app.use(
    helmet({
      // CSP enabled for production; relaxed/disabled locally to avoid breaking Angular dev.
      contentSecurityPolicy: isProd
        ? {
            useDefaults: true,
            directives: {
              defaultSrc: ["'self'"],
              baseUri: ["'self'"],
              imgSrc: ["'self'", 'data:', 'https:'],
              scriptSrc: ["'self'"],
              styleSrc: ["'self'", "'unsafe-inline'", 'https:'],
              connectSrc: ["'self'", 'http://localhost:4200', 'http://localhost:3000', 'http://localhost:3003', 'ws:', 'wss:'],
              fontSrc: ["'self'", 'https:', 'data:'],
              objectSrc: ["'none'"],
              frameAncestors: ["'none'"],
            },
          }
        : false,
      crossOriginEmbedderPolicy: false,
    }),
  );

  // Configuración de CORS con los hosts locales y de producción
  app.enableCors({
    origin: [
      'http://localhost:4200',
      'http://18.188.142.122:3000',
      'http://localhost:3000',
      'http://localhost:3003',
      'http://localhost:58715',
      'http://34.122.143.204', // 🔧 Tu IP de producción agregada para evitar rechazos de Socket.io
    ],
    credentials: true,
    allowedHeaders: ['Content-Type', 'Authorization', 'X-XSRF-TOKEN'],
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  });
  configureHttpRateLimits(app);

  // Ensure XSRF cookie exists for cookie-authenticated sessions.
  app.use((req: any, res: any, next: any) => {
    const hasSessionCookie = req.cookies?.['access_token'] || req.cookies?.['refresh_token'];
    if (hasSessionCookie && !req.cookies?.['XSRF-TOKEN']) {
      const secure = process.env.NODE_ENV === 'production';
      const token = require('crypto').randomUUID();
      res.cookie('XSRF-TOKEN', token, {
        httpOnly: false,
        secure,
        sameSite: 'lax',
        path: '/',
      });
      req.cookies['XSRF-TOKEN'] = token;
    }

    const safeMethods = ['GET', 'HEAD', 'OPTIONS'];
    if (safeMethods.includes(req.method)) return next();
    if (!hasSessionCookie) return next(); // no cookie-auth session to protect

    const csrfCookie = req.cookies?.['XSRF-TOKEN'];
    const csrfHeader = req.headers['x-xsrf-token'];
    if (!csrfCookie || !csrfHeader || csrfCookie !== csrfHeader) {
      return res.status(403).json({
        success: false,
        statusCode: 403,
        message: 'Invalid CSRF token',
        data: null,
      });
    }
    return next();
  });


  // 🔒 Validaciones globales
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // Swagger config
  const config = new DocumentBuilder()
    .setTitle('Yah API')
    .setDescription('Backend SaaS multiempresa')
    .setVersion('1.0')
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        in: 'header',
      },
      'access-token',
    )
    .build();

  app.useGlobalInterceptors(new ResponseInterceptor());
  app.useGlobalFilters(new AllExceptionsFilter());

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('docs', app, document);

  // 🖼️ Carpeta de subida de imágenes + estáticos
  const uploadsDir = path.join(process.cwd(), 'uploads');
  fs.mkdirSync(uploadsDir, { recursive: true });
  app.use('/uploads', express.static(uploadsDir));

  // 🚀 Inicialización del adaptador de Redis para asegurar las sesiones del socket
  const redisIoAdapter = new RedisIoAdapter(app);
  await redisIoAdapter.connectToRedis();
  app.useWebSocketAdapter(redisIoAdapter);

  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
