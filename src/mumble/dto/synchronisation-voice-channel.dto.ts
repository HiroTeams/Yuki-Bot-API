import {IsArray, IsNotEmpty, IsNumber, ValidateNested} from "class-validator";
import {Type} from "class-transformer";

export class PlayerPosition{
    @IsNotEmpty()
    player: string;

    @IsNotEmpty()
    @IsNumber()
    x: number;

    @IsNotEmpty()
    @IsNumber()
    y: number;

    @IsNotEmpty()
    @IsNumber()
    z: number;

    @IsNotEmpty()
    level: string;
}

export class SynchronisationVoiceChannelDto{

    @IsNotEmpty()
    @IsNumber()
    distance: number;

    @IsNotEmpty()
    @IsArray()
    @ValidateNested({each: true})
    @Type(_ => PlayerPosition)
    players: PlayerPosition[];
}
