const RECEIVER = 'http://localhost:4318'

const ENV = `OTEL_SERVICE_NAME=my-api
OTEL_EXPORTER_OTLP_ENDPOINT=${RECEIVER}
OTEL_EXPORTER_OTLP_HEADERS=x-vitthas-key=vt_YOUR_API_KEY`

/** How an app connects. The page in Vitthas writes the same with the real address and key filled in. */
export const FRAMEWORKS = [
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
  {
    id: 'hono',
    name: 'Hono',
    file: 'src/index.ts',
    code: `import { vitthas } from '@vitthas/hono'
import { Hono } from 'hono'

const app = vitthas(new Hono())`,
    added: [1, 4],
    guide: 'hono',
    note: 'Wrap your app where you create it.',
  },
  {
    id: 'other',
    name: 'Anything else',
    file: '.env',
    code: ENV,
    added: [2, 3],
    guide: 'opentelemetry',
    note: 'Point the OpenTelemetry SDK of your language at Vitthas. No code changes.',
  },
]
