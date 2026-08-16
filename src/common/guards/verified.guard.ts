import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import { UsersService } from '../../users/users.service';

/**
 * Blocks unverified accounts from every action beyond auth and reading their
 * own profile. Must run after JwtAuthGuard so `request.user` is populated.
 * Looks the flag up fresh from the DB (like ProjectMembershipGuard does for
 * roles) rather than trusting a JWT claim, so a super admin's verification
 * takes effect immediately without waiting for token refresh.
 */
@Injectable()
export class VerifiedGuard implements CanActivate {
  constructor(private readonly usersService: UsersService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const userId = request.user?.userId;

    const user = await this.usersService.findById(userId);
    if (!user || (!user.isVerified && !user.isSuperAdmin)) {
      throw new ForbiddenException(
        'Your account is not verified yet. Please contact an administrator.',
      );
    }
    return true;
  }
}
