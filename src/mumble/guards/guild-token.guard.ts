import {CanActivate, ExecutionContext, Injectable, UnauthorizedException} from '@nestjs/common';
import {Repository} from "typeorm";
import {GuildEntity} from "../entities/guild.entity";
import {InjectRepository} from "@nestjs/typeorm";

@Injectable()
export class GuildTokenGuard implements CanActivate {
    constructor(
        @InjectRepository(GuildEntity)
        private guildRepository: Repository<GuildEntity>
    ) {
    }

    async canActivate(
        context: ExecutionContext,
    ): Promise<boolean> {
        const request = context.switchToHttp().getRequest();
        const authorization = request.headers.authorization;
        if (!authorization.startsWith('Bearer ')) throw new UnauthorizedException('Token invalide');
        const token = authorization.split(' ')[1];
        if (!token) throw new UnauthorizedException('Token invalide');
        const guildEntity = await this.guildRepository.findOne({
            mumbleToken: token
        });
        if(!guildEntity) throw new UnauthorizedException('Token invalide');
        request.guild = {
            guildId: guildEntity.id,
            mumbleChannelId: guildEntity.mumbleChannelId
        }
        return true;
    }
}
