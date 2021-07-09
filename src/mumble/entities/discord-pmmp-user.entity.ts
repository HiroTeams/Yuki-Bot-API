import {Column, Entity, JoinTable, ManyToOne, PrimaryGeneratedColumn, UpdateDateColumn} from "typeorm";
import {GuildEntity} from "./guild.entity";

@Entity('discord-pmmp-user')
export class DiscordPmmpUserEntity {

    @UpdateDateColumn()
    updatedAt: Date;

    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    userId: string;

    @Column()
    pocketmineUsername: string;

    @Column({
        default: false
    })
    isActive: boolean;

    @Column({
        scale: 4
    })
    activationCode: string;

    @ManyToOne(() => GuildEntity, guild => guild.discordPmmpUser, {
        onDelete: "CASCADE"
    })
    @JoinTable()
    guild: GuildEntity;
}
