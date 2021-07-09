import {createParamDecorator, ExecutionContext} from '@nestjs/common';

export const Guild = createParamDecorator(
    (data: unknown, ctx: ExecutionContext) => {
        const request = ctx.switchToHttp().getRequest();
        return request.guild;
    },
)
