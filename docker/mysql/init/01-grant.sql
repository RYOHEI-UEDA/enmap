-- Prismaがマイグレーションの確認に使う、一時的なデータベースを作れるようにする
-- MySQLを最初に起動したときに1回だけ実行される
GRANT ALL PRIVILEGES ON `prisma_migrate_shadow_db%`.* TO 'enmap'@'%';
