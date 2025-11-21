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
export class UpdateUserPhotoInput {
	@Field(() => String)
	@IsOptional()
	@IsString()
	photoPath?: string;
}
