import { Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { SuperAdminGuard } from '../common/guards/super-admin.guard';
import { UsersService } from '../users/users.service';

@Controller('admin')
@UseGuards(JwtAuthGuard, SuperAdminGuard)
export class AdminController {
  constructor(private readonly usersService: UsersService) {}

  @Get('users/pending')
  findPending() {
    return this.usersService.findPendingUsers();
  }

  @Post('users/:userId/verify')
  verify(@Param('userId') userId: string) {
    return this.usersService.verifyUser(userId);
  }
}
