import { INestApplication, ValidationPipe } from '@nestjs/common'
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger'

/** settings shared by the server and the tests */
export function setup(app: INestApplication) {
  app.useGlobalPipes(new ValidationPipe({ transform: true, whitelist: true, forbidNonWhitelisted: true }))
  app.enableShutdownHooks()
  const config = new DocumentBuilder().setTitle('Flats API').build()
  SwaggerModule.setup('docs', app, () => SwaggerModule.createDocument(app, config))
}
