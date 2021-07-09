import {IsNotEmpty} from "class-validator";

export class ActiveDiscordUserDto{
    @IsNotEmpty()
    code: string;
}
