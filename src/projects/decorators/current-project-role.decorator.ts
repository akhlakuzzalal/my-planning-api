import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { ProjectRole } from '../schemas/project.schema';

/**
 * Reads the role `ProjectMembershipGuard` attaches to the request after
 * confirming membership. Only valid on routes guarded by it.
 */
export const CurrentProjectRole = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): ProjectRole => {
    const request = ctx.switchToHttp().getRequest();
    return request.projectRole;
  },
);
