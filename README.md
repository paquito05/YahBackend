<p align="center">
  <a href="http://nestjs.com/" target="blank"><img src="https://nestjs.com/img/logo-small.svg" width="120" alt="Nest Logo" /></a>
</p>

[circleci-image]: https://img.shields.io/circleci/build/github/nestjs/nest/master?token=abc123def456
[circleci-url]: https://circleci.com/gh/nestjs/nest

  <p align="center">A progressive <a href="http://nodejs.org" target="_blank">Node.js</a> framework for building efficient and scalable server-side applications.</p>
    <p align="center">
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/v/@nestjs/core.svg" alt="NPM Version" /></a>
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/l/@nestjs/core.svg" alt="Package License" /></a>
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/dm/@nestjs/common.svg" alt="NPM Downloads" /></a>
<a href="https://circleci.com/gh/nestjs/nest" target="_blank"><img src="https://img.shields.io/circleci/build/github/nestjs/nest/master" alt="CircleCI" /></a>
<a href="https://coveralls.io/github/nestjs/nest?branch=master" target="_blank"><img src="https://coveralls.io/repos/github/nestjs/nest/badge.svg?branch=master#9" alt="Coverage" /></a>
<a href="https://discord.gg/G7Qnnhy" target="_blank"><img src="https://img.shields.io/badge/discord-online-brightgreen.svg" alt="Discord"/></a>
<a href="https://opencollective.com/nest#backer" target="_blank"><img src="https://opencollective.com/nest/backers/badge.svg" alt="Backers on Open Collective" /></a>
<a href="https://opencollective.com/nest#sponsor" target="_blank"><img src="https://opencollective.com/nest/sponsors/badge.svg" alt="Sponsors on Open Collective" /></a>
  <a href="https://paypal.me/kamilmysliwiec" target="_blank"><img src="https://img.shields.io/badge/Donate-PayPal-ff3f59.svg" alt="Donate us"/></a>
    <a href="https://opencollective.com/nest#sponsor"  target="_blank"><img src="https://img.shields.io/badge/Support%20us-Open%20Collective-41B883.svg" alt="Support us"></a>
  <a href="https://twitter.com/nestframework" target="_blank"><img src="https://img.shields.io/twitter/follow/nestframework.svg?style=social&label=Follow" alt="Follow us on Twitter"></a>
</p>
  <!--[![Backers on Open Collective](https://opencollective.com/nest/backers/badge.svg)](https://opencollective.com/nest#backer)
  [![Sponsors on Open Collective](https://opencollective.com/nest/sponsors/badge.svg)](https://opencollective.com/nest#sponsor)-->

## Description

[Nest](https://github.com/nestjs/nest) framework TypeScript starter repository.

## Project setup

```bash
$ npm install
```

## Compile and run the project

```bash
# development
$ npm run start

# watch mode
$ npm run start:dev

# production mode
$ npm run start:prod
```

## Run tests

```bash
# unit tests
$ npm run test

# e2e tests
$ npm run test:e2e

# test coverage
$ npm run test:cov
```

## Deployment

When you're ready to deploy your NestJS application to production, there are some key steps you can take to ensure it runs as efficiently as possible. Check out the [deployment documentation](https://docs.nestjs.com/deployment) for more information.

If you are looking for a cloud-based platform to deploy your NestJS application, check out [Mau](https://mau.nestjs.com), our official platform for deploying NestJS applications on AWS. Mau makes deployment straightforward and fast, requiring just a few simple steps:

```bash
$ npm install -g mau
$ mau deploy
```

With Mau, you can deploy your application in just a few clicks, allowing you to focus on building features rather than managing infrastructure.

## Resources

Check out a few resources that may come in handy when working with NestJS:

- Visit the [NestJS Documentation](https://docs.nestjs.com) to learn more about the framework.
- For questions and support, please visit our [Discord channel](https://discord.gg/G7Qnnhy).
- To dive deeper and get more hands-on experience, check out our official video [courses](https://courses.nestjs.com/).
- Deploy your application to AWS with the help of [NestJS Mau](https://mau.nestjs.com) in just a few clicks.
- Visualize your application graph and interact with the NestJS application in real-time using [NestJS Devtools](https://devtools.nestjs.com).
- Need help with your project (part-time to full-time)? Check out our official [enterprise support](https://enterprise.nestjs.com).
- To stay in the loop and get updates, follow us on [X](https://x.com/nestframework) and [LinkedIn](https://linkedin.com/company/nestjs).
- Looking for a job, or have a job to offer? Check out our official [Jobs board](https://jobs.nestjs.com).

## Support

Nest is an MIT-licensed open source project. It can grow thanks to the sponsors and support by the amazing backers. If you'd like to join them, please [read more here](https://docs.nestjs.com/support).

## Stay in touch

- Author - [Kamil Myśliwiec](https://twitter.com/kammysliwiec)
- Website - [https://nestjs.com](https://nestjs.com/)
- Twitter - [@nestframework](https://twitter.com/nestframework)

## License

Nest is [MIT licensed](https://github.com/nestjs/nest/blob/master/LICENSE).

## Controles de seguridad para revisión

### R4 · Respaldos PostgreSQL

El planificador y la ruta administrativa de respaldos usan el mismo proceso. Se transmite el volcado de PostgreSQL directamente a GnuPG y solo se publica el archivo cifrado completo. La retención y la bitácora se mantienen para los nuevos archivos `.dump.gpg`.

1. Prepara una clave pública OpenPGP en formato ASCII y comprueba su huella completa. Guarda la clave privada con el responsable de la restauración, fuera del servidor de la API.
2. Configura `BACKUP_GPG_PUBLIC_KEY_FILE` y `BACKUP_GPG_RECIPIENT`. El valor predeterminado de la ruta en Docker es `/app/backups/recipient.asc` en el volumen privado de respaldos. Si falta la configuración, el planificador permanece desactivado y la ejecución manual indica que falta la clave.
3. Configura `BACKUP_INTERVAL_MINUTES`, `BACKUP_RETENTION_DAYS`, `BACKUP_MAX_FILES` y, si corresponde, `BACKUP_RUN_ON_STARTUP`. Una cuenta de plataforma puede ejecutar `POST /backups/run` y consultar la bitácora. En Windows, `BACKUP_PG_DUMP_BINARY` y `BACKUP_GPG_BINARY` permiten indicar rutas absolutas.
4. En un entorno privado de recuperación, verifica el SHA-256 y descifra una copia con `gpg --output recuperacion.dump --decrypt copia.dump.gpg`. Si el descifrado termina correctamente, importa a una base vacía con `pg_restore --exit-on-error --single-transaction --no-owner --no-privileges --dbname yah_restauracion recuperacion.dump`. Verifica los registros y elimina el archivo temporal.

Restringe el acceso al volumen o al almacenamiento de producción. Los volcados versionados se retiran del árbol actual y pueden seguir en el historial. Si existen respaldos antiguos `.sql.gz`, revisa su migración y custodia por separado.

### R5 y R6 · Autenticación y roles

NestJS exige un JWT de acceso para las rutas de controladores HTTP. Las excepciones explícitas son el inicio y recuperación de sesión y la ruta raíz de estado. Swagger y las imágenes públicas siguen sirviéndose como recursos HTTP fuera de los controladores de negocio.

El backend reconstruye el rol y los permisos consultando las membresías activas de PostgreSQL. Los reportes usan la empresa de esa sesión. La administración de roles valida la empresa, el permiso del actor y los permisos que puede delegar. Angular consulta `GET /auth/me` con la cookie de sesión (también disponible como `GET /auth/session`) para recuperar los roles y permisos vigentes. El PR de Angular se integra en su repositorio.

### R9 · Límite de peticiones

El límite HTTP es de 600 peticiones por minuto por IP. Inicio de sesión, verificación, renovación y recuperación comparten un límite adicional de 30 por minuto por IP. Ajusta los valores con `RATE_LIMIT_PER_MINUTE` y `AUTH_RATE_LIMIT_PER_MINUTE`. Una respuesta limitada devuelve HTTP 429 y `Retry-After`.

Si se opera detrás de un proxy que sobrescribe los encabezados reenviados, indica solo las IP o redes de esos proxies en `TRUST_PROXY_CIDRS`, separadas por comas. El contador es local a cada instancia. El límite compartido entre réplicas y la mitigación de DDoS en infraestructura deben configurarse donde se publica la API.

### Pruebas reproducibles

Ejecuta `npm test -- --runInBand http-security`. La prueba de integración usa una base simulada para demostrar 401 sin sesión, 403 sin permiso, el alcance de la empresa autenticada y 429 después de superar el límite. Ejecuta el procedimiento de respaldo y restauración con datos ficticios para obtener la evidencia de R4.
