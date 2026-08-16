import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import { UsersService } from '../../users/users.service';

/** Must run after JwtAuthGuard so `request.user` is populated. */
@Injectable()
export class SuperAdminGuard implements CanActivate {
  constructor(private readonly usersService: UsersService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const userId = request.user?.userId;

    const user = await this.usersService.findById(userId);
    if (!user || !user.isSuperAdmin) {
      throw new ForbiddenException('Only a super admin can do this');
    }
    return true;
  }
}
