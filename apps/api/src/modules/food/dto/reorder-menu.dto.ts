import { IsArray, IsString } from 'class-validator';

export class ReorderMenuDto {
  // Menu item ids in the desired display order.
  @IsArray()
  @IsString({ each: true })
  ids: string[];
}
