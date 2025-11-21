// Для работы с GraphQL
import {
  Args,
  Int,
  Mutation,
  Query,
  Resolver
} from '@nestjs/graphql';
// Сервис для работы с языками
import { LanguageService } from './language.service';
// Модели Prisma
import { Language } from './entities/language.entity';

@Resolver(() => Language)
export class LanguageResolver {
  constructor(private readonly languageService: LanguageService) {}

  // Запрос на вывод языков
  @Query(() => [Language], { name: 'languages' })
  findAllLanguages() {
    return this.languageService.findAllLanguages();
  };

  // Запрос на вывод языка по id
  @Query(() => Language, { name: 'language' })
  findOneLanguage(@Args('id', { type: () => Int }) id: number) {
    return this.languageService.findOneLanguage(id);
  };

  // Мутация для создания языков
  @Mutation(() => String)
  async fetchLanguagesAndSave() {
    return this.languageService.fetchLanguagesAndSave();
  };
}