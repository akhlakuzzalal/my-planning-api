import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Issue, IssueSchema } from './schemas/issue.schema';
import { IssueActivity, IssueActivitySchema } from './activity/issue-activity.schema';
import { IssueActivityService } from './activity/issue-activity.service';
import { IssueComment, IssueCommentSchema } from './comments/issue-comment.schema';
import { IssueCommentsService } from './comments/issue-comments.service';
import { IssuesService } from './issues.service';
import { IssuesController } from './issues.controller';
import { ProjectsModule } from '../projects/projects.module';
import { RealtimeModule } from '../realtime/realtime.module';
import { UsersModule } from '../users/users.module';
import { VerifiedGuard } from '../common/guards/verified.guard';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Issue.name, schema: IssueSchema },
      { name: IssueActivity.name, schema: IssueActivitySchema },
      { name: IssueComment.name, schema: IssueCommentSchema },
    ]),
    ProjectsModule,
    RealtimeModule,
    UsersModule,
  ],
  controllers: [IssuesController],
  providers: [IssuesService, IssueActivityService, IssueCommentsService, VerifiedGuard],
  exports: [IssuesService],
})
export class IssuesModule {}
