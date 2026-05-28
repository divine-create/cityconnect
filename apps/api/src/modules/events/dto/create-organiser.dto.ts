import { IsOptional, IsString, MinLength } from 'class-validator';

export class CreateOrganiserDto {
  @IsString()
  @MinLength(2)
  name: string;

  @IsOptional()
  @IsString()
  bio?: string;
}
