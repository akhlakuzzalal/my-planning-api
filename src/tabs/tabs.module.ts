import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Tab, TabSchema } from './schemas/tab.schema';
import { TabsService } from './tabs.service';
import { TabsController } from './tabs.controller';
import { ProjectsModule } from '../projects/projects.module';
import { UsersModule } from '../users/users.module';
import { VerifiedGuard } from '../common/guards/verified.guard';
import { Issue, IssueSchema } from '../issues/schemas/issue.schema';
import { IssueActivity, IssueActivitySchema } from '../issues/activity/issue-activity.schema';
import { IssueComment, IssueCommentSchema } from '../issues/comments/issue-comment.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Tab.name, schema: TabSchema },
      { name: Issue.name, schema: IssueSchema },
      { name: IssueActivity.name, schema: IssueActivitySchema },
      { name: IssueComment.name, schema: IssueCommentSchema },
    ]),
    ProjectsModule,
    UsersModule,
  ],
  controllers: [TabsController],
  providers: [TabsService, VerifiedGuard],
  exports: [TabsService],
})
export class TabsModule {}
