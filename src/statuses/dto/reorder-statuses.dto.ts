import { ArrayMinSize, IsArray, IsMongoId } from 'class-validator';

export class ReorderStatusesDto {
  @IsArray()
  @ArrayMinSize(1)
  @IsMongoId({ each: true })
  orderedIds: string[];
}
