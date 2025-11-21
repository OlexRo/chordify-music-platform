import { InputType, Field, Int } from '@nestjs/graphql';

@InputType()
export class UpdateLanguageInput {
  @Field(() => Int)
  id: number;

  @Field(() => String, { nullable: true })
  titleLanguage?: string;
}