import {
  Body,
  Controller,
  Delete,
  ForbiddenException,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ProjectMembershipGuard } from '../projects/guards/project-membership.guard';
import { VerifiedGuard } from '../common/guards/verified.guard';
import { CurrentProjectRole } from '../projects/decorators/current-project-role.decorator';
import { ProjectRole } from '../projects/schemas/project.schema';
import { CurrentUser, AuthenticatedUser } from '../common/decorators/current-user.decorator';
import { RealtimeGateway } from '../realtime/realtime.gateway';
import { IssuesService } from './issues.service';
import { CreateIssueDto } from './dto/create-issue.dto';
import { UpdateIssueDto } from './dto/update-issue.dto';
import { CreateCommentDto } from './dto/create-comment.dto';

const CAN_DELETE_ISSUE_ROLES = [ProjectRole.Owner, ProjectRole.Admin];

@Controller('projects/:projectId/issues')
@UseGuards(JwtAuthGuard, VerifiedGuard, ProjectMembershipGuard)
export class IssuesController {
  constructor(
    private readonly issuesService: IssuesService,
    private readonly realtimeGateway: RealtimeGateway,
  ) {}

  @Post()
  async create(
    @Param('projectId') projectId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateIssueDto,
  ) {
    const issue = await this.issuesService.create(projectId, user.userId, dto);
    this.realtimeGateway.emitToProject(projectId, 'issue:created', issue);
    return issue;
  }

  @Get()
  findAll(@Param('projectId') projectId: string, @Query('tabId') tabId?: string) {
    return this.issuesService.findAllForProject(projectId, tabId);
  }

  @Patch(':issueId')
  async update(
    @Param('projectId') projectId: string,
    @Param('issueId') issueId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: UpdateIssueDto,
  ) {
    const issue = await this.issuesService.update(issueId, user.userId, dto);
    this.realtimeGateway.emitToProject(projectId, 'issue:updated', issue);
    return issue;
  }

  @Delete(':issueId')
  async remove(
    @Param('projectId') projectId: string,
    @Param('issueId') issueId: string,
    @CurrentProjectRole() role: ProjectRole,
  ) {
    if (!CAN_DELETE_ISSUE_ROLES.includes(role)) {
      throw new ForbiddenException('Only owners and admins can delete issues');
    }
    const result = await this.issuesService.remove(issueId);
    this.realtimeGateway.emitToProject(projectId, 'issue:deleted', { issueId });
    return result;
  }

  @Get(':issueId/activity')
  getActivity(@Param('issueId') issueId: string) {
    return this.issuesService.getActivity(issueId);
  }

  @Get(':issueId/comments')
  getComments(@Param('issueId') issueId: string) {
    return this.issuesService.getComments(issueId);
  }

  @Post(':issueId/comments')
  addComment(
    @Param('projectId') projectId: string,
    @Param('issueId') issueId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateCommentDto,
  ) {
    return this.issuesService.addComment(issueId, projectId, user.userId, dto.body);
  }
}
