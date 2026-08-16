import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Project, ProjectSchema } from './schemas/project.schema';
import { ProjectsService } from './projects.service';
import { ProjectsController } from './projects.controller';
import { ProjectMembershipGuard } from './guards/project-membership.guard';
import { VerifiedGuard } from '../common/guards/verified.guard';
import { UsersModule } from '../users/users.module';
import { Tab, TabSchema } from '../tabs/schemas/tab.schema';
import { Status, StatusSchema } from '../statuses/schemas/status.schema';
import { Issue, IssueSchema } from '../issues/schemas/issue.schema';
import { IssueActivity, IssueActivitySchema } from '../issues/activity/issue-activity.schema';
import { IssueComment, IssueCommentSchema } from '../issues/comments/issue-comment.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Project.name, schema: ProjectSchema },
      { name: Tab.name, schema: TabSchema },
      { name: Status.name, schema: StatusSchema },
      { name: Issue.name, schema: IssueSchema },
      { name: IssueActivity.name, schema: IssueActivitySchema },
      { name: IssueComment.name, schema: IssueCommentSchema },
    ]),
    UsersModule,
  ],
  controllers: [ProjectsController],
  providers: [ProjectsService, ProjectMembershipGuard, VerifiedGuard],
  exports: [ProjectsService, ProjectMembershipGuard],
})
export class ProjectsModule {}
