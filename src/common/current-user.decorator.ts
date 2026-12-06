import { createParamDecorator, ExecutionContext } from '@nestjs/common';
export interface RequestUser { userId: number; email: string; role: 'tenant' | 'owner' | 'admin'; }
export const CurrentUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): RequestUser =>
    ctx.switchToHttp().getRequest().user,
);
