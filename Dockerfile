# Pin Node 26, the Active LTS. The floating tag `node:lts` tracks that
# same major, and official images for Node 26 and newer do not ship Yarn
# or Corepack. `yarn` was then "not found" (exit 127) during
# `yarn install --frozen-lockfile`.
# bookworm-slim is a published Node 26 variant: smaller than the full
# Debian image, and it still has npm plus the CA store HTTPS needs.
# https://github.com/nodejs/docker-node/blob/main/26/bookworm-slim/Dockerfile
FROM node:26-bookworm-slim

LABEL org.opencontainers.image.description "An API to expose a Ting sensor's information for use Home Assistant"
LABEL org.opencontainers.image.source "https://github.com/zero-executioner/whisker-private-api"

WORKDIR /build

# Yarn 1.22.22 is the frozen classic release this yarn.lock was written with.
# npm is in the base image; yarn is not.
RUN npm install --global --allow-scripts=yarn yarn@1.22.22 \
  && yarn --version \
  && node -e "if (typeof fetch !== 'function') process.exit(1)"

COPY package.json yarn.lock ./
# tsx is a devDependency and `yarn start` needs it. --production=false
# keeps that install even when the builder sets NODE_ENV=production.
RUN yarn install --frozen-lockfile --production=false

COPY . .
CMD ["yarn", "start"]
