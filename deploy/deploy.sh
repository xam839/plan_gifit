#!/usr/bin/env bash
# نشر متجر حور الورود على PythonAnywhere عبر الـ API
# التوكن لا يُكتب هنا: يُحقن من إعدادات الجلسة، أو مرّره بنفسك:  PA_TOKEN=xxx ./deploy/deploy.sh
set -euo pipefail
cd "$(dirname "$0")/.."
PA_USER="${PA_USER:-portfifa}"
PA_HOST="${PA_HOST:-eu.pythonanywhere.com}"
DOMAIN="${DOMAIN:-portzone.waqqad.sa}"
DEST="/home/$PA_USER/hoor"
API="https://$PA_HOST/api/v0/user/$PA_USER"
AUTH=(); [ -n "${PA_TOKEN:-}" ] && AUTH=(-H "Authorization: Token $PA_TOKEN")

n=0
for f in $(git ls-files | grep -v -e '^README.md$' -e '^deploy/'); do
  code=$(curl -sS "${AUTH[@]}" -o /dev/null -w "%{http_code}" -X POST "$API/files/path$DEST/$f" -F "content=@$f")
  [[ "$code" =~ ^20[01]$ ]] || { echo "فشل رفع $f ($code)"; exit 1; }
  n=$((n+1))
done
echo "تم رفع $n ملف"
curl -sS "${AUTH[@]}" -o /dev/null -w "إعادة التشغيل: %{http_code}\n" -X POST "$API/webapps/$DOMAIN/reload/"
echo "https://$DOMAIN"
