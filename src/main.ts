import {NestFactory} from '@nestjs/core';
import {AppModule} from './app.module';
import * as morgan from 'morgan';
import {ValidationPipe} from "@nestjs/common";
import * as dotenv from 'dotenv';
dotenv.config();
import * as fs from 'fs';

async function bootstrap() {
    const httpsOptions = {
        key: fs.readFileSync("./secrets/server.key"),
        cert: fs.readFileSync("./secrets/server.cert"),
    };
    const app = await NestFactory.create(AppModule, {
        httpsOptions
    });
    app.use(morgan('dev'));
    app.enableCors();
    app.useGlobalPipes(new ValidationPipe({
        transform: true,
        whitelist: true,
        forbidNonWhitelisted: true
    }));
    console.log(`Run in port ${process.env.APP_PORT}`);
    await app.listen(+process.env.APP_PORT);
}

bootstrap();
