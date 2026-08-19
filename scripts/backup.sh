#!/bin/bash
# PostgreSQL backup script for Event Platform
# Kullanim: ./backup.sh [backup_dir]

set -euo pipefail

BACKUP_DIR="${1:-./backups}"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
BACKUP_FILE="${BACKUP_DIR}/event_platform_${TIMESTAMP}.sql.gz"
RETENTION_DAYS=30

DB_HOST="${DB_HOST:-localhost}"
DB_PORT="${DB_PORT:-5432}"
DB_NAME="${DB_NAME:-event_platform}"
DB_USER="${DB_USER:-postgres}"

mkdir -p "$BACKUP_DIR"

echo "[$(date)] Starting backup of ${DB_NAME}..."

pg_dump -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -d "$DB_NAME" \
  --no-owner --no-privileges --clean --if-exists \
  | gzip > "$BACKUP_FILE"

FILESIZE=$(du -h "$BACKUP_FILE" | cut -f1)
echo "[$(date)] Backup completed: ${BACKUP_FILE} (${FILESIZE})"

echo "[$(date)] Cleaning backups older than ${RETENTION_DAYS} days..."
find "$BACKUP_DIR" -name "event_platform_*.sql.gz" -mtime +"$RETENTION_DAYS" -delete

TOTAL_BACKUPS=$(find "$BACKUP_DIR" -name "event_platform_*.sql.gz" | wc -l)
echo "[$(date)] Total backups: ${TOTAL_BACKUPS}"
echo "[$(date)] Backup process completed successfully"
