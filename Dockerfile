# syntax=docker/dockerfile:1

FROM oven/bun:1.5.0-alpine AS build
WORKDIR /app
# Install before copying the source, so a code change does not download the dependencies again
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile
COPY . .
RUN bun run build

# The site is plain files, so the image only needs a web server
FROM caddy:2.11-alpine
COPY Caddyfile /etc/caddy/Caddyfile
COPY --from=build /app/dist/client /srv
EXPOSE 80
