import { IsInt, IsOptional, IsString, MinLength } from 'class-validator';

export class CreateStatusDto {
  @IsString()
  @MinLength(1)
  name: string;

  @IsOptional()
  @IsString()
  color?: string;

  @IsOptional()
  @IsInt()
  order?: number;
}
