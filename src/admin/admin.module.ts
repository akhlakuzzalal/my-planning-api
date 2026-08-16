import { Module } from '@nestjs/common';
import { UsersModule } from '../users/users.module';
import { AdminController } from './admin.controller';
import { SuperAdminGuard } from '../common/guards/super-admin.guard';

@Module({
  imports: [UsersModule],
  controllers: [AdminController],
  providers: [SuperAdminGuard],
})
export class AdminModule {}
