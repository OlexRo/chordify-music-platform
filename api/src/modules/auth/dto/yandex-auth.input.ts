import { Field, InputType } from '@nestjs/graphql'

@InputType()
export class YandexAuthInput {
  @Field() 
  code: string;
}