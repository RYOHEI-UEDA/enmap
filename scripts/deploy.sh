#!/usr/bin/env bash
# EC2の中で、ubuntuユーザーとして動かす更新の手順（.github/workflows/ci.ymlから呼ばれる）
# どれか1つでも失敗したら、そこで止める
set -euo pipefail

cd /home/ubuntu/enmap
npm ci
npm run build

# MySQLを動かし、準備ができるまで待つ
sudo docker compose up -d --wait
# まだ反映していないテーブルの変更を、データベースに反映する
npx prisma migrate deploy

sudo systemctl restart enmap

# 動き始めるまで何度か試し、返事がなければ失敗にする
curl --fail --silent --show-error --retry 10 --retry-delay 3 --retry-all-errors \
  http://127.0.0.1:3000/api/health
