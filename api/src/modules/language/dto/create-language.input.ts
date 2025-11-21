import { InputType, Field } from '@nestjs/graphql';

@InputType()
export class CreateLanguageInput {
  @Field(() => String)
  titleLanguage: string;
}
