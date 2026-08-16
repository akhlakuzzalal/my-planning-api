import { Module } from '@nestjs/common';
import { UploadsService } from './uploads.service';
import { UploadsController } from './uploads.controller';
import { UsersModule } from '../users/users.module';
import { VerifiedGuard } from '../common/guards/verified.guard';

@Module({
  imports: [UsersModule],
  controllers: [UploadsController],
  providers: [UploadsService, VerifiedGuard],
})
export class UploadsModule {}
