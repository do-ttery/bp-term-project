#!/usr/bin/env bash
# JCloud 배포 스크립트: 빌드 → 서버로 업로드(rsync) → 응답 확인
# 사용법: npm run deploy
# 접속 정보는 환경변수로 바꿀 수 있다. (키 파일은 저장소에 두지 않는다)
set -euo pipefail

HOST="${DEPLOY_HOST:-s.jedutools.io}"
SSH_PORT="${DEPLOY_SSH_PORT:-13043}"
WEB_PORT="${DEPLOY_WEB_PORT:-23043}"
USER_NAME="${DEPLOY_USER:-ubuntu}"
KEY="${DEPLOY_KEY:-$HOME/.ssh/mdk.pem}"
REMOTE_DIR="${DEPLOY_PATH:-/var/www/term-project}"

cd "$(dirname "$0")/.."

if [ ! -f "$KEY" ]; then
  echo "키 파일을 찾을 수 없습니다: $KEY (DEPLOY_KEY 로 지정하세요)" >&2
  exit 1
fi
if [ ! -f .env.local ]; then
  echo ".env.local 이 없습니다. Firebase 설정 없이 빌드하면 앱이 동작하지 않습니다." >&2
  exit 1
fi

echo "▶ 1/3 빌드"
npm run build

echo "▶ 2/3 업로드 → $USER_NAME@$HOST:$REMOTE_DIR"
# --delete: 이전 빌드의 남은 파일(옛 해시 이름의 js/css)을 서버에서 지운다
rsync -az --delete -e "ssh -i $KEY -p $SSH_PORT" dist/ "$USER_NAME@$HOST:$REMOTE_DIR/"

echo "▶ 3/3 응답 확인"
URL="http://$HOST:$WEB_PORT"
for path in / /login /no-such-page; do
  code=$(curl -s -o /dev/null -w '%{http_code}' "$URL$path")
  echo "  $path → $code"
  [ "$code" = "200" ] || { echo "배포 확인 실패: $path 가 $code 를 반환했습니다." >&2; exit 1; }
done

echo "✅ 배포 완료: $URL"
