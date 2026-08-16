import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Status, StatusSchema } from './schemas/status.schema';
import { StatusesService } from './statuses.service';
import { StatusesController } from './statuses.controller';
import { ProjectsModule } from '../projects/projects.module';
import { UsersModule } from '../users/users.module';
import { VerifiedGuard } from '../common/guards/verified.guard';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Status.name, schema: StatusSchema }]),
    ProjectsModule,
    UsersModule,
  ],
  controllers: [StatusesController],
  providers: [StatusesService, VerifiedGuard],
  exports: [StatusesService],
})
export class StatusesModule {}
