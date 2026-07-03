#!/bin/sh
set -e

# =========================
# 핵심 변수 기본값
# =========================
: "${server_name:=localhost}"
: "${DOCUMENT_ROOT:=/usr/local/apache2/htdocs}"
: "${ALLOW_OVERRIDE:=All}"
: "${DIRECTORY_INDEX:=index.html}"
: "${DIRECTORY_OPTIONS:=-Indexes +FollowSymLinks}"

# =========================
# 선택 변수 기본값
# =========================
: "${ERROR_403:=/403.html}"
: "${ERROR_404:=/404.html}"

# =========================
# DocumentRoot 디렉토리 생성
# =========================
mkdir -p "${DOCUMENT_ROOT}"

# =========================
# Apache 기본 설정파일 생성
# =========================
envsubst '${server_name} ${DOCUMENT_ROOT} ${ALLOW_OVERRIDE} ${DIRECTORY_INDEX} ${DIRECTORY_OPTIONS}' \
  < /usr/local/apache2/templates/httpd.conf.template \
  > /usr/local/apache2/conf/httpd.conf

# =========================
# .htaccess 설정파일 생성
# =========================
envsubst '${DIRECTORY_INDEX} ${ERROR_403} ${ERROR_404}' \
  < /usr/local/apache2/templates/.htaccess.template \
  > "${DOCUMENT_ROOT}/.htaccess"

# =========================
# Apache 설정 문법 검사
# =========================
httpd -t

# =========================
# Apache 실행
# =========================
exec "$@"
