import {
  InputType,
  Field,
  Int
} from '@nestjs/graphql';
import {
  IsOptional,
  IsString
} from 'class-validator';

@InputType()
export class UpdateSongPhotoInput {
  @Field(() => String)
  @IsOptional()
  @IsString()
  photoPath?: string;
}
