import { IsIn, IsOptional, IsString, MinLength } from 'class-validator';

export const UPLOAD_FOLDERS = ['issues', 'avatars'] as const;
export type UploadFolder = (typeof UPLOAD_FOLDERS)[number];

export class PresignUploadDto {
  @IsString()
  @MinLength(1)
  fileName: string;

  @IsString()
  @MinLength(1)
  contentType: string;

  @IsOptional()
  @IsIn(UPLOAD_FOLDERS)
  folder?: UploadFolder;
}
