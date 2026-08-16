import { IsEmail, IsEnum } from 'class-validator';
import { ProjectRole } from '../schemas/project.schema';

export class AddMemberDto {
  @IsEmail()
  email: string;

  @IsEnum(ProjectRole)
  role: ProjectRole;
}
