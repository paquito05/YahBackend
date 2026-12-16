#!/usr/bin/env bash
# ==============================================================================
# Firewall Perimetral (UFW) para servidor Linux / GCP - Sistema POS YAH
# Mitiga Riesgo 1 (Firewall): Exposición de puertos internos (5432/6379) en red plana
# ==============================================================================
set -euo pipefail

echo "[*] Configurando políticas por defecto en UFW..."
ufw default deny incoming
ufw default allow outgoing

echo "[*] Permitiendo únicamente tráfico web y administración controlada..."
ufw allow 80/tcp comment 'HTTP (NGINX proxy)'
ufw allow 443/tcp comment 'HTTPS (NGINX TLS)'
ufw limit 22/tcp comment 'SSH con rate-limit contra fuerza bruta'

echo "[*] Bloqueando acceso externo directo a PostgreSQL, Redis y puerto directo de API..."
ufw deny 5432/tcp comment 'Bloquear PostgreSQL al exterior'
ufw deny 6379/tcp comment 'Bloquear Redis al exterior'

echo "[*] Habilitando firewall UFW..."
ufw --force enable
ufw status verbose
