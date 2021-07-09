import {MiddlewareConsumer, Module, NestModule} from '@nestjs/common';
import {AppController} from './app.controller';
import {AppService} from './app.service';
import {MumbleModule} from './mumble/mumble.module';
import {HelmetMiddleware} from "@nest-middlewares/helmet";
import {TypeOrmModule} from '@nestjs/typeorm';
import * as dotenv from 'dotenv';
import {DiscordPmmpUserEntity} from "./mumble/entities/discord-pmmp-user.entity";
import {GuildEntity} from "./mumble/entities/guild.entity";

dotenv.config();
@Module({
    imports: [
        MumbleModule,
        TypeOrmModule.forRoot({
            type: 'mariadb',
            host: process.env.DB_HOST,
            port: +process.env.DB_PORT,
            username: process.env.DB_USERNAME,
            password: process.env.DB_PASSWORD,
            database: process.env.DB_NAME,
            synchronize: false,
            timezone: 'UTC+1',
            entities: [DiscordPmmpUserEntity, GuildEntity]
        })
    ],
    controllers: [AppController],
    providers: [AppService],
})
export class AppModule implements NestModule{
    configure(consumer: MiddlewareConsumer): any {
        consumer
            .apply(HelmetMiddleware).forRoutes('');
    }
}
