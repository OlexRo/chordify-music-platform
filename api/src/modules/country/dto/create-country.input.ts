import { Field, InputType } from '@nestjs/graphql'

@InputType()
export class CreateCountryInput {
  @Field(() => String, { description: 'Название страны' })
  titleCountry: string;

  @Field(() => String, { description: 'Официальное описание страны' })
  descriptionCountry: string;

  @Field(() => String, { description: 'Код страны (2 символа)' })
  codeCountry: string;

  @Field(() => String, { description: 'Путь к изображению флага страны' })
  photoPath: string;
}