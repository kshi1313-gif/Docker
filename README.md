# Docker

Docker 이미지 빌드, 컨테이너 실행, Docker Compose, 간단한 서비스 배포를 실습하기 위한 저장소입니다. 기본 Dockerfile 예제부터 Apache, FTP, Python Flask, Go 멀티 스테이지 빌드, HAProxy, BIND DNS, Node.js 게임 컨테이너까지 단계별 예제가 포함되어 있습니다.

## 핵심 구성

| 경로 | 내용 |
| --- | --- |
| `bin/` | 실습 환경에서 사용할 `bashrc`, `vimrc`, `nrm` 같은 개인 설정 파일입니다. |
| `docker/05_*` | Dockerfile 기본 문법, `RUN`, `USER`, `WORKDIR`, 이미지 레이어, 쉘 스크립트 실행, Python/Go/Apache/FTP 서비스 이미지 예제입니다. |
| `docker/07_compose*` | Docker Compose로 Nginx, MongoDB, PostgreSQL, HAProxy 구성을 실행하는 예제입니다. |
| `docker/07_haproxy-cmd/` | HAProxy 설정 파일 단독 실습 예제입니다. |
| `docker/Project/` | BIND9 DNS 서버를 Compose로 실행하기 위한 설정과 zone 파일 예제입니다. |
| `docker/team_project/` | Apache HTTPD 이미지를 커스터마이징하고 Compose로 웹 서비스를 실행하는 팀 프로젝트 예제입니다. |
| `docker/docker-js-games/` | Node.js 정적 서버로 여러 JavaScript 게임을 컨테이너화하는 예제입니다. |

## 주요 실습 주제

- Dockerfile 명령어: `FROM`, `RUN`, `COPY`, `CMD`, `ENTRYPOINT`, `EXPOSE`, `WORKDIR`, `USER`
- 이미지 빌드와 컨테이너 실행
- Docker Compose 기반 다중 컨테이너 구성
- 볼륨, 네트워크, 포트 매핑
- Apache, Nginx, FTP, DNS, Python Flask, Go, Node.js 서비스 컨테이너화
- 멀티 스테이지 빌드와 경량 이미지 구성

## 빠른 실행 예시

```bash
# 단일 Dockerfile 빌드
cd docker/05_python
docker build -t flask-sample .
docker run --rm -p 5000:5000 flask-sample

# Compose 서비스 실행
cd docker/team_project
docker compose up -d
docker compose ps
docker compose down
```

## 추천 학습 순서

1. `docker/05_dockerfile`, `docker/05_RUN`, `docker/05_workdir`, `docker/05_user`에서 Dockerfile 기본 문법을 확인합니다.
2. `docker/05_python`, `docker/05_MultiStage`, `docker/05_minpro*`에서 서비스 이미지 제작 흐름을 실습합니다.
3. `docker/07_compose*`에서 여러 컨테이너를 Compose로 묶어 실행합니다.
4. `docker/Project`와 `docker/team_project`에서 DNS와 웹 서비스 프로젝트 구성을 확인합니다.
5. `docker/docker-js-games`에서 동일한 Dockerfile로 여러 앱을 빌드하는 방식을 확인합니다.

## 주의

- 일부 파일에는 실습용 IP, 계정, 경로가 고정되어 있습니다. 실행 전 본인 환경에 맞게 수정하세요.
- `docker/Project/docker-compose.yml`은 `/root/docker/Project/...` 경로를 볼륨으로 사용하므로 로컬 경로를 확인해야 합니다.
- 공개 저장소에 올릴 때는 실제 운영 비밀번호, 개인 키, 내부 도메인 정보가 포함되지 않도록 확인하세요.
