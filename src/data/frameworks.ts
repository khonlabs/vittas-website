import { SDK_VERSION } from './sdk'

/** The frameworks that have an SDK, with the code from the Connect page of the product. */
type Framework = {
  /** The end of the address of its guide. */
  id: string
  name: string
  file: string
  code: string
  /** The lines to add, counted from 1. */
  added: number[]
}

const NODE = 'src/index.ts'
const GO = 'github.com/khonlabs/vittas-poc/sdks/go'

/** Frameworks whose app goes through one function. */
const wrapped = (id: string, name: string, imports: string, app: string): Framework => ({
  id,
  name,
  file: NODE,
  code: `import { vittas } from '@vittas/${id}'
${imports}

const app = vittas(${app})`,
  added: [1, 4],
})

const go = (id: string, name: string, setup: string[], own?: string): Framework => {
  const imports = [...(own ? [own] : []), `${GO}/vittas${id}`]
  return {
    id,
    name,
    file: 'main.go',
    code: `import (
${imports.map((one) => `\t"${one}"`).join('\n')}
)

func main() {
${setup.map((line) => `\t${line}`).join('\n')}

	// Your middleware and routes come after it
}`,
    added: [1 + imports.length, 4 + imports.length + setup.length],
  }
}

/** Go frameworks whose finished router goes to the server through the SDK. */
const served = (id: string, name: string, sdk: string, router: string, imports: string[]): Framework => {
  const packages = [...imports, `${GO}/${sdk}`]
  return {
    id,
    name,
    file: 'main.go',
    code: `import (
\t"net/http"

${packages.map((one) => `\t"${one}"`).join('\n')}
)

func main() {
\t${router}
\t// Your middleware and routes

\thttp.ListenAndServe(":3000", ${sdk}.Handler(${router.split(' ')[0]}))
}`,
    added: [3 + packages.length, 10 + packages.length],
  }
}

/** In the same order as in the menu of the docs. */
export const LANGUAGES: { language: string; frameworks: Framework[] }[] = [
  {
    language: 'TypeScript',
    frameworks: [
      wrapped('express', 'Express', "import express from 'express'", 'express()'),
      {
        id: 'nestjs',
        name: 'NestJS',
        file: 'src/app.module.ts',
        code: `import { Module } from '@nestjs/common'
import { VittasModule } from '@vittas/nestjs'

@Module({
  imports: [VittasModule.forRoot()],
})
export class AppModule {}`,
        added: [2, 5],
      },
      wrapped('hono', 'Hono', "import { Hono } from 'hono'", 'new Hono()'),
      {
        id: 'elysia',
        name: 'Elysia',
        file: NODE,
        code: `import { vittas } from '@vittas/elysia'
import { Elysia } from 'elysia'

const app = new Elysia().use(vittas())`,
        added: [1, 4],
      },
      wrapped('fastify', 'Fastify', "import fastify from 'fastify'", 'fastify()'),
      wrapped('koa', 'Koa', "import Koa from 'koa'", 'new Koa()'),
      {
        id: 'nextjs',
        name: 'Next.js',
        file: 'instrumentation.ts',
        code: `import { vittas } from '@vittas/nextjs'

export const { register, onRequestError } = vittas()`,
        added: [1, 3],
      },
      {
        id: 'tanstack-start',
        name: 'TanStack Start',
        file: 'src/server.ts',
        code: `import handler from '@tanstack/react-start/server-entry'
import { vittas } from '@vittas/tanstack-start'

export default vittas(handler)`,
        added: [2, 4],
      },
    ],
  },
  {
    language: 'Go',
    frameworks: [
      go('gin', 'Gin', ['r := gin.Default()', 'vittasgin.Use(r)'], 'github.com/gin-gonic/gin'),
      go('fiber', 'Fiber', ['app := vittasfiber.New(fiber.Config{})'], 'github.com/gofiber/fiber/v3'),
      go('echo', 'Echo', ['e := vittasecho.New()']),
      go('chi', 'chi', ['r := vittaschi.NewRouter()']),
      served('gorilla-mux', 'Gorilla Mux', 'vittasmux', 'r := mux.NewRouter()', ['github.com/gorilla/mux']),
      served('net-http', 'net/http', 'vittashttp', 'mux := http.NewServeMux()', []),
    ],
  },
  {
    language: 'Python',
    frameworks: [
      {
        id: 'fastapi',
        name: 'FastAPI',
        file: 'main.py',
        code: `from fastapi import FastAPI
from vittas.fastapi import vittas

app = vittas(FastAPI())`,
        added: [2, 4],
      },
      {
        id: 'django',
        name: 'Django',
        file: 'settings.py',
        code: `INSTALLED_APPS = [
    "vittas.django",
    # Your apps
]`,
        added: [2],
      },
      {
        id: 'flask',
        name: 'Flask',
        file: 'app.py',
        code: `from flask import Flask
from vittas.flask import vittas

app = vittas(Flask(__name__))`,
        added: [2, 4],
      },
    ],
  },
  {
    language: 'Java and PHP',
    frameworks: [
      {
        id: 'spring-boot',
        name: 'Spring Boot',
        file: 'build.gradle.kts',
        code: `dependencies {
    implementation("io.github.khonlabs:vittas-spring-boot-starter:${SDK_VERSION}")
}

// Your code stays as it is`,
        added: [2],
      },
      {
        id: 'laravel',
        name: 'Laravel',
        file: 'Terminal',
        code: `composer config repositories.vittas composer http://localhost:4318/sdk/composer
composer config secure-http false  # only without HTTPS
composer require vittas/laravel

# Your code stays as it is`,
        added: [1, 2, 3],
      },
    ],
  },
  {
    language: '.NET',
    frameworks: [
      {
        id: 'aspnet-core',
        name: 'ASP.NET Core',
        file: 'Program.cs',
        code: `var builder = WebApplication.CreateBuilder(args);
builder.Services.AddVittas();`,
        added: [2],
      },
    ],
  },
]

export const FRAMEWORKS = LANGUAGES.flatMap(({ frameworks }) => frameworks)
