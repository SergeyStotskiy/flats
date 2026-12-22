import { NestFactory } from '@nestjs/core'
import { AppModule } from './app.module.js'
import { setup } from './setup.js'

const app = await NestFactory.create(AppModule)
setup(app)
// only this computer: there are no accounts yet
await app.listen(Number(process.env.PORT ?? 3000), '127.0.0.1')
