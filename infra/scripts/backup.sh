#!/bin/bash
set -e

BACKUP_DIR="./backups"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
BACKUP_FILE="$BACKUP_DIR/event_platform_$TIMESTAMP.sql.gz"

echo "📦 Veritabani yedegi aliniyor..."

mkdir -p "$BACKUP_DIR"

docker exec event-postgres pg_dump -U ${POSTGRES_USER:-postgres} event_platform | gzip > "$BACKUP_FILE"

echo "✅ Yedek alindi: $BACKUP_FILE"

# 30 gun eski yedekleri temizle
find "$BACKUP_DIR" -name "*.sql.gz" -mtime +30 -delete
echo "🧹 30 gun eski yedekler temizlendi"

# Restore ornegi (manuel):
# gunzip -c backups/event_platform_YYYYMMDD_HHMMSS.sql.gz | docker exec -i event-postgres psql -U postgres event_platform
#
# Cron (prod host):
# 0 3 * * * cd /opt/event-platform && bash infra/scripts/backup.sh >> /var/log/event-backup.log 2>&1

