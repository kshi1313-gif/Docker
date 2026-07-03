FROM node:alpine

WORKDIR /app

ARG GAME_DIR
ENV PORT=3000
ENV DATA_DIR=/data

COPY server.js /app/server.js
COPY ${GAME_DIR}/ /app/public/

RUN mkdir -p /data \
    && addgroup -S appgroup \
    && adduser -S appuser -G appgroup \
    && chown -R appuser:appgroup /app /data

USER appuser

EXPOSE 3000

CMD ["node", "server.js"]