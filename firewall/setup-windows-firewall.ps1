# ==============================================================================
# Firewall Perimetral (Windows Defender Firewall) - Sistema POS YAH
# Mitiga Riesgo 1 (Firewall): Bloquea conexiones entrantes externas a PostgreSQL
# (5432) y Redis (6379), permitiendo solo acceso local (loopback).
# Ejecutar como Administrador en PowerShell.
# ==============================================================================

$ErrorActionPreference = 'Stop'

$rules = @(
  @{ Name = 'POS_YAH_Block_Postgres_External'; Port = 5432; Desc = 'Bloquea acceso externo al puerto PostgreSQL 5432' },
  @{ Name = 'POS_YAH_Block_Redis_External'; Port = 6379; Desc = 'Bloquea acceso externo al puerto Redis 6379' }
)

foreach ($rule in $rules) {
  $existing = Get-NetFirewallRule -DisplayName $rule.Name -ErrorAction SilentlyContinue
  if ($existing) {
    Remove-NetFirewallRule -DisplayName $rule.Name
  }

  New-NetFirewallRule `
    -DisplayName $rule.Name `
    -Description $rule.Desc `
    -Direction Inbound `
    -Action Block `
    -Protocol TCP `
    -LocalPort $rule.Port `
    -RemoteAddress Any `
    -Profile Public,Private | Out-Null

  Write-Host "[OK] Regla creada: $($rule.Name) (Puerto TCP $($rule.Port) bloqueado)"
}
