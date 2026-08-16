import { IsArray, IsDateString, IsMongoId, IsOptional, IsString, MinLength } from 'class-validator';

export class CreateIssueDto {
  @IsMongoId()
  tabId: string;

  @IsMongoId()
  statusId: string;

  @IsString()
  @MinLength(1)
  title: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  imageUrls?: string[];

  @IsOptional()
  @IsArray()
  @IsMongoId({ each: true })
  assigneeIds?: string[];

  @IsOptional()
  @IsDateString()
  dueDate?: string;
}
