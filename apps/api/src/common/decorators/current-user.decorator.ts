import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { JwtPayload } from '@telehealth/shared';

export const CurrentUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): JwtPayload => {
    const request = ctx.switchToHttp().getRequest();
    return request.user;
  },
);

export const ClientInfo = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    return {
      ipAddress: request.ip || request.headers['x-forwarded-for'] || null,
      userAgent: request.headers['user-agent'] || null,
    };
  },
);
