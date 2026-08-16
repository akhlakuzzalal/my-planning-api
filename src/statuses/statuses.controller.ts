import { Body, Controller, Delete, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ProjectMembershipGuard } from '../projects/guards/project-membership.guard';
import { VerifiedGuard } from '../common/guards/verified.guard';
import { StatusesService } from './statuses.service';
import { CreateStatusDto } from './dto/create-status.dto';
import { UpdateStatusDto } from './dto/update-status.dto';
import { ReorderStatusesDto } from './dto/reorder-statuses.dto';

@Controller('projects/:projectId/statuses')
@UseGuards(JwtAuthGuard, VerifiedGuard, ProjectMembershipGuard)
export class StatusesController {
  constructor(private readonly statusesService: StatusesService) {}

  @Post()
  create(@Param('projectId') projectId: string, @Body() dto: CreateStatusDto) {
    return this.statusesService.create(projectId, dto);
  }

  @Get()
  findAll(@Param('projectId') projectId: string) {
    return this.statusesService.findAllForProject(projectId);
  }

  // Must be declared before ":statusId" — otherwise Nest matches "reorder"
  // as a :statusId param value and this route is never reached.
  @Patch('reorder')
  reorder(@Param('projectId') projectId: string, @Body() dto: ReorderStatusesDto) {
    return this.statusesService.reorder(projectId, dto.orderedIds);
  }

  @Patch(':statusId')
  update(@Param('statusId') statusId: string, @Body() dto: UpdateStatusDto) {
    return this.statusesService.update(statusId, dto);
  }

  @Delete(':statusId')
  remove(@Param('statusId') statusId: string) {
    return this.statusesService.remove(statusId);
  }
}
