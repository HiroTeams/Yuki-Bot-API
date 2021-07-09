import {Module} from '@nestjs/common';
import {MumbleService} from './mumble.service';
import {MumbleController} from './mumble.controller';
import {TypeOrmModule} from "@nestjs/typeorm";
import {DiscordPmmpUserEntity} from "./entities/discord-pmmp-user.entity";
import {GuildEntity} from "./entities/guild.entity";
import {Client} from "@typeit/discord";
import * as dotenv from 'dotenv';

dotenv.config();

@Module({
    imports: [
        TypeOrmModule.forFeature([DiscordPmmpUserEntity, GuildEntity])
    ],
    providers: [MumbleService, {
        provide: 'DiscordBot',
        useFactory: async () => {
            const client = new Client();
            await client.login(process.env.BOT_TOKEN)
            return client;
        }
    }],
    controllers: [MumbleController]
})
export class MumbleModule {
}
