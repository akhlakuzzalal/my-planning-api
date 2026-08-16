import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { ProjectsService } from '../projects.service';

/**
 * Reads `projectId` from route params. Feature modules whose routes are
 * nested elsewhere (e.g. /issues/:id) must resolve the owning project
 * themselves before authorizing, since there's no projectId param to read.
 */
@Injectable()
export class ProjectMembershipGuard implements CanActivate {
  constructor(private readonly projectsService: ProjectsService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const projectId = request.params.projectId;
    const userId = request.user?.userId;

    request.projectRole = await this.projectsService.assertMember(projectId, userId);
    return true;
  }
}
