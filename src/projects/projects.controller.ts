import {
  Body,
  Controller,
  Delete,
  ForbiddenException,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser, AuthenticatedUser } from '../common/decorators/current-user.decorator';
import { VerifiedGuard } from '../common/guards/verified.guard';
import { ProjectMembershipGuard } from './guards/project-membership.guard';
import { CurrentProjectRole } from './decorators/current-project-role.decorator';
import { ProjectRole } from './schemas/project.schema';
import { ProjectsService } from './projects.service';
import { CreateProjectDto } from './dto/create-project.dto';
import { UpdateProjectDto } from './dto/update-project.dto';
import { AddMemberDto } from './dto/add-member.dto';
import { UpdateMemberRoleDto } from './dto/update-member-role.dto';

@Controller('projects')
@UseGuards(JwtAuthGuard, VerifiedGuard)
export class ProjectsController {
  constructor(private readonly projectsService: ProjectsService) {}

  @Post()
  create(@CurrentUser() user: AuthenticatedUser, @Body() dto: CreateProjectDto) {
    return this.projectsService.create(user.userId, dto);
  }

  @Get()
  findAll(@CurrentUser() user: AuthenticatedUser) {
    return this.projectsService.findAllForUser(user.userId);
  }

  @Get(':projectId')
  @UseGuards(ProjectMembershipGuard)
  findOne(@Param('projectId') projectId: string) {
    return this.projectsService.findOneOrThrow(projectId);
  }

  @Patch(':projectId')
  @UseGuards(ProjectMembershipGuard)
  update(@Param('projectId') projectId: string, @Body() dto: UpdateProjectDto) {
    return this.projectsService.update(projectId, dto);
  }

  @Delete(':projectId')
  @UseGuards(ProjectMembershipGuard)
  remove(@Param('projectId') projectId: string, @CurrentProjectRole() role: ProjectRole) {
    if (role !== ProjectRole.Owner) {
      throw new ForbiddenException('Only the owner can delete the project');
    }
    return this.projectsService.remove(projectId);
  }

  @Get(':projectId/members')
  @UseGuards(ProjectMembershipGuard)
  findMembers(@Param('projectId') projectId: string) {
    return this.projectsService.findMembers(projectId);
  }

  @Post(':projectId/members')
  @UseGuards(ProjectMembershipGuard)
  addMember(
    @Param('projectId') projectId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: AddMemberDto,
  ) {
    return this.projectsService.addMember(projectId, user.userId, dto.email, dto.role);
  }

  @Patch(':projectId/members/:userId')
  @UseGuards(ProjectMembershipGuard)
  updateMemberRole(
    @Param('projectId') projectId: string,
    @Param('userId') targetUserId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: UpdateMemberRoleDto,
  ) {
    return this.projectsService.updateMemberRole(projectId, user.userId, targetUserId, dto.role);
  }

  @Delete(':projectId/members/:userId')
  @UseGuards(ProjectMembershipGuard)
  removeMember(
    @Param('projectId') projectId: string,
    @Param('userId') targetUserId: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.projectsService.removeMember(projectId, user.userId, targetUserId);
  }
}
