import {BadRequestException, Inject, Injectable, NotFoundException, UnauthorizedException} from '@nestjs/common';
import {Repository} from "typeorm";
import {DiscordPmmpUserEntity} from "./entities/discord-pmmp-user.entity";
import {InjectRepository} from "@nestjs/typeorm";
import {ActiveDiscordUserDto} from "./dto/active-discord-user.dto";
import {GuildPayload} from "./payload/guild.payload";
import {PlayerPosition, SynchronisationVoiceChannelDto} from "./dto/synchronisation-voice-channel.dto";
import {Client} from "@typeit/discord";
import {Collection, Guild, GuildMember, VoiceChannel} from "discord.js";

@Injectable()
export class MumbleService {
    private channelName = '🌍 Mumble - ';

    constructor(
        @InjectRepository(DiscordPmmpUserEntity)
        private discordPmmpUserRepository: Repository<DiscordPmmpUserEntity>,
        @Inject('DiscordBot')
        private discordBot: Client
    ) {
    }

    async activeDiscordUser(
        activeDiscordUserDto: ActiveDiscordUserDto, player: string, guild: GuildPayload
    ) {
        const targetUser = await this.discordPmmpUserRepository.createQueryBuilder('pmmpUser')
            .where('updatedAt >= :tenMinuteAgo and pocketmineUsername LIKE :pocketmineUsername and guildId LIKE :guild', {
                tenMinuteAgo: new Date(Date.now() - 1000 * 60 * 10).toISOString(),
                pocketmineUsername: player,
                guild: guild.guildId
            })
            .getOne();
        if (!targetUser) {
            throw new NotFoundException(`L'enregistrement a expiré ou n'existe plus`);
        }
        if (targetUser.isActive) {
            throw new BadRequestException(`Ton compte est déjà activé`);
        }
        if (targetUser.activationCode !== activeDiscordUserDto.code) {
            throw new UnauthorizedException(`Le code d'activation est erroné`);
        }
        return await this.discordPmmpUserRepository.save({
            ...targetUser,
            isActive: true
        });
    }

    async synchronizeVoiceChannel(synchronisationDto: SynchronisationVoiceChannelDto, guildPayload: GuildPayload) {
        if (!guildPayload.mumbleChannelId) return;
        const guild = await this.getGuild(guildPayload.guildId);
        if (!guild) return;
        // @ts-ignore
        const mumbleWaitingChannel: VoiceChannel = guild.channels.cache.get(guildPayload.mumbleChannelId);
        if (!mumbleWaitingChannel) return;
        // @ts-ignore
        const voiceChannels: Collection<string,VoiceChannel> = guild.channels.cache.filter(channel => channel.type === 'voice');

        const onChannelMembers: GuildMember[] = [];
        mumbleWaitingChannel.members && onChannelMembers.push(...mumbleWaitingChannel.members.array());
        voiceChannels.forEach(channel => {
            if (channel.name.startsWith(this.channelName)) {
                channel.members && onChannelMembers.push(...channel.members.array());
            }
        });
        if (onChannelMembers.length === 0) return;

        const group = await this.createPlayersGroups(synchronisationDto, guildPayload, onChannelMembers);
        if(group.length === 0) return this.removeExtraMumbleChannel(voiceChannels, [], mumbleWaitingChannel);
        const everyoneRole = guild.roles.cache.find(r => r.name === '@everyone');
        for (let [channelNumber, users] of Object.entries(group)) {
            const channelName = this.channelName + channelNumber;
            let channel = voiceChannels.find(channel => channel.name === channelName);
            if(!channel){
                channel = await guild.channels.create(channelName, {
                    type: "voice",
                    parent: mumbleWaitingChannel.parent,
                    permissionOverwrites: [{deny: "CONNECT", allow: "VIEW_CHANNEL" ,id: everyoneRole.id}]
                })
            }
            // @ts-ignore
            for (const user of users){
                await user.voice.setChannel(channel.id);
            }
            this.removeExtraMumbleChannel(voiceChannels, group, mumbleWaitingChannel);
        }
    }

    private async removeExtraMumbleChannel(voiceChannels: Collection<string, VoiceChannel>, group: GuildMember[][], mumbleWaitingChannel: VoiceChannel){
        let i = 0;
        while(i < voiceChannels.size){
            const channelName = this.channelName + i;
            if(i >= group.length) {
                const targetVoiceChannel = voiceChannels.find(channel => channel.name === channelName);
                if(targetVoiceChannel){
                    for (const member of targetVoiceChannel.members.array()){
                        await member.voice.setChannel(mumbleWaitingChannel.id)
                    }
                    targetVoiceChannel.delete();
                }
            }
            i++;
        }
    }

    private async getGuild(guildId: string): Promise<Guild> {
        const guildManager = this.discordBot.guilds;
        let guild: Guild = guildManager.cache.get(guildId);
        if (!guild) {
            try {
                guild = await guildManager.fetch(guildId);
            } catch (e) {
            }
        }
        return guild;
    }

    private async createPlayersGroups(synchronisationDto: SynchronisationVoiceChannelDto, guild: GuildPayload, guildMembers: GuildMember[]): Promise<Array<Array<GuildMember>>> {
        const groups: Array<Array<PlayerPosition>> = [];
        for (let playerPosition of synchronisationDto.players) {
            // @ts-ignore
            const user = await this.discordPmmpUserRepository.findOne({
                pocketmineUsername: playerPosition.player,
                isActive: true,
                guild: guild.guildId
            });
            if (!user) continue;
            const member = guildMembers.find(member => member.id === user.userId);
            if (!member) continue;
            playerPosition = {
                ...playerPosition,
                // @ts-ignore
                member: member
            }
            let addGroup = true;
            let i = 0;
            startloop:
                while (i < groups.length) {
                    let j = 0;
                    while (j < groups[i].length) {
                        const targetPlayer = groups[i][j];
                        if (targetPlayer.player === playerPosition.player) continue;
                        if (targetPlayer.level !== playerPosition.level) continue;
                        if (this.distance(playerPosition, targetPlayer) <= synchronisationDto.distance) {
                            groups[i].push(playerPosition);
                            addGroup = false;
                            break startloop;
                        }
                        j++;
                    }
                    i++;
                }
            if (addGroup) {
                groups.push([playerPosition]);
            }
        }
        let i = 0;
        while (i < groups.length) {
            let j = 0;
            while (j < groups[i].length) {
                const targetPlayer = groups[i][j];
                // @ts-ignore
                groups[i][j] = targetPlayer.member;
                j++;
            }
            i++;
        }
        // @ts-ignore
        return groups;
    }

    private distance(firstPlayer: PlayerPosition, secondPlayer: PlayerPosition): number {
        const distanceSquared = ((firstPlayer.x - secondPlayer.x) ** 2) + ((firstPlayer.y - secondPlayer.y) ** 2) + ((firstPlayer.z - secondPlayer.z) ** 2);
        return Math.sqrt(distanceSquared);
    }
}
