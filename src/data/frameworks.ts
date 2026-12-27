const RECEIVER = 'http://localhost:4318'

/** The SDK that the newest release of Vitthas installs. */
const SDK_VERSION = '0.7.0'

const ENV = `OTEL_SERVICE_NAME=my-api
OTEL_EXPORTER_OTLP_ENDPOINT=${RECEIVER}
OTEL_EXPORTER_OTLP_HEADERS=x-vitthas-key=vt_YOUR_API_KEY`

const GO = 'github.com/khonlabs/vitthas-demo/sdks/go'

/** Wraps an app of Node.js where it is made. */
const wrapped = (id: string, imports: string, app: string) => ({
  id,
  file: 'src/index.ts',
  code: `import { vitthas } from '@vitthas/${id}'
${imports}

const app = vitthas(${app})`,
  added: [1, 4],
  guide: id,
  note: 'Wrap your app where you create it.',
})

const go = (id: string, imports: string[], lines: string[], added: number[], note: string) => ({
  id,
  file: 'main.go',
  code: `import (
${[...imports, `${GO}/vitthas${id}`].map((name) => `\t"${name}"`).join('\n')}
)

func main() {
${lines.map((line) => `\t${line}`).join('\n')}

\t// Your middleware and routes come after it
}`,
  added,
  guide: id,
  note,
})

type Framework = {
  id: string
  name: string
  file: string
  code: string
  /** The lines to add, counted from 1. */
  added: number[]
  /** The page in the documentation. */
  guide: string
  note: string
}

/** How an app connects. The page in Vitthas writes the same with the real address and key filled in. */
export const LANGUAGES: { language: string; frameworks: Framework[] }[] = [
  {
    language: 'TypeScript',
    frameworks: [
      {
        id: 'nestjs',
        name: 'NestJS',
        file: 'src/app.module.ts',
        code: `import { Module } from '@nestjs/common'
import { VitthasModule } from '@vitthas/nestjs'

@Module({
  imports: [VitthasModule.forRoot()],
})
export class AppModule {}`,
        added: [2, 5],
        guide: 'nestjs',
        note: 'Your controllers and providers stay as they are.',
      },
      {
        id: 'elysia',
        name: 'Elysia',
        file: 'src/index.ts',
        code: `import { vitthas } from '@vitthas/elysia'
import { Elysia } from 'elysia'

const app = new Elysia().use(vitthas())`,
        added: [1, 4],
        guide: 'elysia',
        note: 'Add it before your first route.',
      },
      { name: 'Hono', ...wrapped('hono', "import { Hono } from 'hono'", 'new Hono()') },
      { name: 'Express', ...wrapped('express', "import express from 'express'", 'express()') },
      { name: 'Fastify', ...wrapped('fastify', "import fastify from 'fastify'", 'fastify()') },
      { name: 'Koa', ...wrapped('koa', "import Koa from 'koa'", 'new Koa()') },
    ],
  },
  {
    language: 'Go',
    frameworks: [
      {
        name: 'Gin',
        ...go(
          'gin',
          ['github.com/gin-gonic/gin'],
          ['r := gin.Default()', 'vitthasgin.Use(r)'],
          [3, 8],
          'Add it right after you make the engine.',
        ),
      },
      {
        name: 'chi',
        ...go('chi', [], ['r := vitthaschi.NewRouter()'], [2, 6], 'Make every router with it.'),
      },
      {
        name: 'Echo',
        ...go('echo', [], ['e := vitthasecho.New()'], [2, 6], 'Make your app with it.'),
      },
      {
        name: 'Fiber',
        ...go(
          'fiber',
          ['github.com/gofiber/fiber/v3'],
          ['app := vitthasfiber.New(fiber.Config{})'],
          [3, 7],
          'Make your app with it.',
        ),
      },
    ],
  },
  {
    language: 'Java',
    frameworks: [
      {
        id: 'spring',
        name: 'Spring Boot',
        file: 'build.gradle.kts',
        code: `repositories {
    mavenCentral()
    maven {
        url = uri("${RECEIVER}/sdk/maven")
        setAllowInsecureProtocol(true)
    }
}

dependencies {
    implementation("io.github.khonlabs:vitthas-spring-boot-starter:${SDK_VERSION}")
}`,
        added: [3, 4, 5, 6, 10],
        guide: 'spring-boot',
        note: 'Add it to your build, with Gradle or Maven. Your code stays as it is.',
      },
    ],
  },
  {
    language: 'Others',
    frameworks: [
      {
        id: 'other',
        name: 'OpenTelemetry',
        file: '.env',
        code: ENV,
        added: [2, 3],
        guide: 'opentelemetry',
        note: 'Point the OpenTelemetry SDK of your language at Vitthas. No code changes.',
      },
    ],
  },
]
