ARG NODE_VERSION=24

# Use base image for all stages.
FROM node:${NODE_VERSION}-alpine as base

WORKDIR /usr/src/app

FROM base as dev

COPY package*.json ./

RUN --mount=type=cache,target=/root/.npm \
    npm ci

COPY . .

ENV NODE_ENV=development

USER node

CMD ["npm", "run","dev"]

# Deps stage: install production dependencies only.
FROM base AS deps

COPY package*.json ./

RUN --mount=type=cache,target=/root/.npm \
    npm ci --omit=dev

FROM base as builder 

COPY --from=dev --chown=node:node /usr/src/app/node_modules ./node_modules
COPY --chown=node:node package*.json tsconfig*.json ./
COPY --chown=node:node src ./src
RUN --mount=type=cache,target=/root/.npm \
RUN --mount=type=cache,target=/root/.npm \
    npm run build

# Runner stage: minimal runtime image with compiled app and production deps.
FROM base AS runner

ENV NODE_ENV=production

COPY --from=deps --chown=node:node /usr/src/app/node_modules ./node_modules
COPY --from=builder --chown=node:node /usr/src/app/dist ./dist
COPY --chown=node:node public ./public
USER node

# Expose the port that the application listens on.
EXPOSE 3000

# Run the application.
CMD ["npm", "run", "start"]