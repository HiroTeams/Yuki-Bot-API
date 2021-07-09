import {Body, Controller, Get, Param, Post, UseGuards} from '@nestjs/common';
import {GuildTokenGuard} from "./guards/guild-token.guard";
import {MumbleService} from "./mumble.service";
import {Guild} from "./decorators/guild.decorator";
import {GuildPayload} from "./payload/guild.payload";
import {ActiveDiscordUserDto} from "./dto/active-discord-user.dto";
import {SynchronisationVoiceChannelDto} from "./dto/synchronisation-voice-channel.dto";

@Controller('mumble')
export class MumbleController {
    constructor(
        private mumbleService: MumbleService
    ) {
    }

    @Post()
    @UseGuards(GuildTokenGuard)
    synchronisationVoiceChannel(
        @Body() synchronisationDto: SynchronisationVoiceChannelDto,
        @Guild() guild: GuildPayload
    ){
        return this.mumbleService.synchronizeVoiceChannel(synchronisationDto, guild);
    }

    @Post(':player')
    @UseGuards(GuildTokenGuard)
    confirmDiscordUser(
        @Body() activeDiscordUserDto: ActiveDiscordUserDto,
        @Guild() guild: GuildPayload,
        @Param('player') player: string
    ){
       return this.mumbleService.activeDiscordUser(activeDiscordUserDto, player, guild);
    }


}
