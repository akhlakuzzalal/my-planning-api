import { IsEnum } from 'class-validator';
import { ProjectRole } from '../schemas/project.schema';

export class UpdateMemberRoleDto {
  @IsEnum(ProjectRole)
  role: ProjectRole;
}
