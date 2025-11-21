// Для работы с GraphQL
import {
  Args,
  Int,
  Mutation,
  Query,
  Resolver
} from '@nestjs/graphql'
// Сервис для работы с заблокированными пользователями
import { BlockedUserService } from './blocked-user.service'
// Модели Prisma
import { BlockedUser } from './entities/blocked-user.entity'
import { Massage } from './entities/message.entity'
// DTO для передачи данных при создании заблокированного пользователя
import { CreateBlockedUserInput } from './dto/create-blocked-user.input'

@Resolver(() => BlockedUser)
export class BlockedUserResolver {
  constructor(private readonly blockedUserService: BlockedUserService) {}

  // Запрос для получения всех заблокированных пользователей
  @Query(() => [BlockedUser], { name: 'findAllBlockedUsers' })
  async findAllBlockedUsers(): Promise<BlockedUser[]> {
    return this.blockedUserService.findAllBlockedUsers();
  };

  // Запрос для получения заблокированного пользователя по id
  @Query(() => BlockedUser, { name: 'findOneBlockedUser' })
  async findOneBlockedUser(
    @Args('userId', { type: () => Int }) userId: number,
    @Args('blockedUserId', { type: () => Int }) blockedUserId: number,
  ): Promise<BlockedUser> {
    return this.blockedUserService.findOneBlockedUser(userId, blockedUserId);
  };

  // Мутация для добавления пользователя в бан
  @Mutation(() => BlockedUser, { name: 'createBlockedUser' })
  async createBlockedUser(
    @Args('createBlockedUserInput') createBlockedUserInput: CreateBlockedUserInput,
  ): Promise<BlockedUser> {
    return this.blockedUserService.createBlockedUser(createBlockedUserInput);
  };

  // Мутация для удаления пользователя из бана
  @Mutation(() => BlockedUser, { name: 'deleteBlockedUser' })
  async deleteBlockedUser(
    @Args('blockedUserId', { type: () => Int }) blockedUserId: number,
  ): Promise<BlockedUser> {
    return this.blockedUserService.deleteBlockedUser(blockedUserId);
  };

  @Query(() => [Massage], { name: 'findAllMessages' })
  async findAllMessages(): Promise<Massage[]> {
    return this.blockedUserService.findAllMessages();
  }

  @Query(() => [Massage], { name: 'findMessagesByUserId' })
    async findMessagesByUserId(
      @Args('userId', { type: () => Int }) userId: number
    ): Promise<Massage[]> {
      return this.blockedUserService.findMessagesByUserId(userId);
    }

  @Mutation(() => Massage, { name: 'createMessageByBlockedUser' })
  async createMessageByBlockedUser(
    @Args('userId', { type: () => Int }) userId: number,
    @Args('textMassage', { type: () => String }) textMassage: string,
  ): Promise<Massage> {
    return this.blockedUserService.createMessageByBlockedUser(userId, textMassage);
  }

  @Mutation(() => Massage, { name: 'deleteMessageById' })
  async deleteMessageById(
    @Args('messageId', { type: () => Int }) messageId: number,
  ): Promise<Massage> {
    return this.blockedUserService.deleteMessageById(messageId);
  }
}
