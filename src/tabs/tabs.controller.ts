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
import { ProjectMembershipGuard } from '../projects/guards/project-membership.guard';
import { VerifiedGuard } from '../common/guards/verified.guard';
import { CurrentProjectRole } from '../projects/decorators/current-project-role.decorator';
import { ProjectRole } from '../projects/schemas/project.schema';
import { TabsService } from './tabs.service';
import { CreateTabDto } from './dto/create-tab.dto';
import { UpdateTabDto } from './dto/update-tab.dto';

const CAN_DELETE_TAB_ROLES = [ProjectRole.Owner, ProjectRole.Admin];

@Controller('projects/:projectId/tabs')
@UseGuards(JwtAuthGuard, VerifiedGuard, ProjectMembershipGuard)
export class TabsController {
  constructor(private readonly tabsService: TabsService) {}

  @Post()
  create(@Param('projectId') projectId: string, @Body() dto: CreateTabDto) {
    return this.tabsService.create(projectId, dto);
  }

  @Get()
  findAll(@Param('projectId') projectId: string) {
    return this.tabsService.findAllForProject(projectId);
  }

  @Patch(':tabId')
  update(@Param('tabId') tabId: string, @Body() dto: UpdateTabDto) {
    return this.tabsService.update(tabId, dto);
  }

  @Delete(':tabId')
  remove(@Param('tabId') tabId: string, @CurrentProjectRole() role: ProjectRole) {
    if (!CAN_DELETE_TAB_ROLES.includes(role)) {
      throw new ForbiddenException('Only owners and admins can delete tabs');
    }
    return this.tabsService.remove(tabId);
  }
}
