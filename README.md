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

El proceso de respaldo se ejecuta fuera de la API. Requiere un cliente `pg_dump` compatible con la base de datos, GnuPG y la clave pública del responsable de la recuperación.

1. Crea un directorio privado fuera del repositorio. Limita su acceso con permisos del sistema operativo o ACL de Windows. Si se replica a un bucket, aplica IAM de mínimo privilegio y bloquea el acceso público.
2. Configura la conexión con `PGSERVICE` o `PGDATABASE` y las variables de libpq. Usa un archivo privado de credenciales (`PGPASSFILE`) si hace falta.
3. Configura `YAH_BACKUP_DIR` con el directorio privado y `YAH_BACKUP_RECIPIENT` con la huella completa y verificada de la clave pública. La clave privada permanece con el responsable de la recuperación. Los binarios se buscan en el PATH, con `YAH_PG_DUMP` y `YAH_GPG` disponibles para indicar rutas absolutas.
4. Ejecuta `npm run backup:postgres`. Se guarda un `.dump.gpg` únicamente después de completar la exportación y el cifrado. Programa esa misma tarea en el entorno que opera los respaldos y aplica allí la retención.
5. Para verificar la recuperación, usa la clave privada en un entorno de restauración. Descifra la copia con `gpg --output recuperacion.dump --decrypt copia.dump.gpg` hacia un directorio privado, preferiblemente sobre un volumen cifrado. Solo si el descifrado termina correctamente, importa el archivo en una base de pruebas **vacía** con `pg_restore --exit-on-error --single-transaction --no-owner --no-privileges --dbname yah_restauracion recuperacion.dump`. Comprueba tablas y registros esperados y elimina el archivo temporal.

El volcado SQL y el SQLite que estaban versionados salen del árbol actual. Las copias previas pueden seguir en el historial. Si contienen datos reales, su tratamiento corresponde al propietario del repositorio.

### R5 y R6 · Autenticación y roles

NestJS exige un JWT de acceso para las rutas de controladores HTTP. Las excepciones explícitas son el inicio y recuperación de sesión y la ruta raíz de estado. Swagger y las imágenes públicas siguen sirviéndose como recursos HTTP fuera de los controladores de negocio.

El backend reconstruye el rol y los permisos consultando las membresías activas de PostgreSQL. Los reportes usan la empresa de esa sesión. La administración de roles valida la empresa, el permiso del actor y los permisos que puede delegar. Angular puede consultar `GET /auth/session` con el token de acceso para recuperar los roles y permisos vigentes. La actualización de Angular debe hacerse en su repositorio.

### R9 · Límite de peticiones

El límite HTTP es de 600 peticiones por minuto por IP. Inicio de sesión, verificación, renovación y recuperación comparten un límite adicional de 30 por minuto por IP. Ajusta los valores con `RATE_LIMIT_PER_MINUTE` y `AUTH_RATE_LIMIT_PER_MINUTE`. Una respuesta limitada devuelve HTTP 429 y `Retry-After`.

Si se opera detrás de un proxy que sobrescribe los encabezados reenviados, indica solo las IP o redes de esos proxies en `TRUST_PROXY_CIDRS`, separadas por comas. El contador es local a cada instancia. El límite compartido entre réplicas y la mitigación de DDoS en infraestructura deben configurarse donde se publica la API.

### Pruebas reproducibles

Ejecuta `npm test -- --runInBand http-security`. La prueba de integración usa una base simulada para demostrar 401 sin sesión, 403 sin permiso, el alcance de la empresa autenticada y 429 después de superar el límite. Ejecuta el procedimiento de respaldo y restauración con datos ficticios para obtener la evidencia de R4.
