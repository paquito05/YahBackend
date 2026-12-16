# Controles de Firewall Implementados en POS YAH (Punto 12)

Este documento describe los **2 riesgos de seguridad** mitigados mediante controles de firewall en **YahBackend**:

---

## Riesgo 1: Exposición directa de puertos internos (PostgreSQL `5432` y Redis `6379`) en red plana
- **Problema:** En el despliegue original (`docker-compose.yml`), PostgreSQL y Redis publicaban sus puertos en todas las interfaces (`0.0.0.0:5432` y `0.0.0.0:6379`), permitiendo intentos de conexión directa desde la red externa hacia la base de datos y caché.
- **Solución implementada:**
  1. **Segmentación de red Docker (`docker-compose.yml`):** Se separó el tráfico en dos redes bridge (`yah_edge_net` para el perímetro de la API y `yah_data_net` privada para datos), y se restringió la publicación local de `postgres` y `redis` exclusivamente a `127.0.0.1`.
  2. **Firewall perimetral de host (`firewall/setup-ufw-firewall.sh` y `firewall/setup-windows-firewall.ps1`):** Políticas `deny incoming` por defecto, apertura exclusiva de puertos web (`80/tcp`, `443/tcp`) y `22/tcp` con `limit`, y bloqueo explícito de los puertos `5432/tcp` y `6379/tcp`.

---

## Riesgo 2: Ataques en capa de aplicación (SQL Injection, XSS, Path Traversal y escáneres ofensivos)
- **Problema:** Peticiones HTTP maliciosas o herramientas automatizadas de reconocimiento (`sqlmap`, `nikto`, sondas a `/.env` o `/.git`, inyecciones SQLi/XSS) alcanzaban los endpoints de NestJS sin filtrado previo.
- **Solución implementada (WAF / Firewall de Aplicación en `src/modules/firewall/`):**
  1. **`FirewallMiddleware` (aplicado globalmente a `*` en `AppModule`):** Inspecciona cada petición entrante (IP, `User-Agent`, ruta decodificada, query params y body JSON) antes de llegar a los controladores y añade cabeceras de endurecimiento (`X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `X-Firewall-Protected: POS-YAH-WAF`).
  2. **`FirewallService`:** Bloquea con `403 Forbidden` ataques de `SQL_INJECTION`, `XSS_ATTACK`, `PATH_TRAVERSAL`, `SENSITIVE_FILE_PROBE` (`/.env`, `/.git`, `/etc/passwd`), `SCANNER_USER_AGENT` y `BLOCKED_IP`, aplicando bloqueo temporal automático a IPs externas reincidentes.
  3. **Endpoints de monitoreo y respuesta (protegidos con JWT + Admin):**
     - `GET /firewall/status`
     - `GET /firewall/events`
     - `POST /firewall/block-ip`
     - `DELETE /firewall/block-ip/:ip`

### Demostración rápida en vivo
```powershell
# Petición maliciosa (el firewall WAF la rechaza con HTTP 403)
Invoke-WebRequest -Uri "http://localhost:3003/orders?filter=1%20UNION%20SELECT%20password%20FROM%20users" -UseBasicParsing
```
