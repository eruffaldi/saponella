# Node 22: minimo richiesto da jsdom 30 e vitest 5 (vedi SPEC.md, DEC-06)
FROM node:22-alpine AS base
WORKDIR /app
COPY package*.json tsconfig.json ./
RUN npm ci
COPY src/ ./src/
COPY scripts/ ./scripts/

# Test: tsc --noEmit + vitest (unitari + smoke jsdom sul file impacchettato)
FROM base AS test
RUN npm test

# Builder: la build fallisce se i test falliscono (dipendenza dallo stage test)
FROM base AS builder
COPY --from=test /app/package.json /tmp/tests-passed
RUN npm run build

# Dev: ricompila a ogni modifica di src/*.ts e serve su :3000
FROM base AS dev
EXPOSE 3000
CMD ["npm", "run", "dev"]
