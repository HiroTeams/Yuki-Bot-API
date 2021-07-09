import {Column, Entity, OneToMany, PrimaryColumn} from "typeorm";
import {DiscordPmmpUserEntity} from "./discord-pmmp-user.entity";

@Entity('guild')
export class GuildEntity {
    @PrimaryColumn()
    id: string;

    @Column({
        nullable: true
    })
    mumbleChannelId: string;

    @Column({
        nullable: true
    })
    mumbleToken: string;

    @OneToMany(() => DiscordPmmpUserEntity, discordPmmpUser => discordPmmpUser.guild)
    discordPmmpUser: DiscordPmmpUserEntity[];
}
