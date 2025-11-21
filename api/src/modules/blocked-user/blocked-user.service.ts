import {
  Injectable,
  NotFoundException
} from '@nestjs/common'
import { BlockedUser, Massage } from '@prisma/client'
import { PrismaService } from '../../../prisma/prisma.service'
import { CreateBlockedUserInput } from './dto/create-blocked-user.input'

@Injectable()
export class BlockedUserService {
  constructor(private readonly prisma: PrismaService) {}

  async findAllBlockedUsers(): Promise<BlockedUser[]> {
    try {
      return this.prisma.blockedUser.findMany({ include: { User: true } });
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new Error(`Неизвестная ошибка: ${ error.message }`);
    }
  };

  async findOneBlockedUser(
    userId: number,
    blockedUserId: number
  ): Promise<BlockedUser> {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException(`Пользователь с id ${userId} не найден`);
    try {
      const blockedUser = await this.prisma.blockedUser.findUnique({ where: { id: blockedUserId } });
      if (!blockedUser) throw new NotFoundException(`Заблокированный пользователь с id ${ blockedUserId } не найден`);
      return blockedUser;
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new Error(`Неизвестная ошибка: ${error.message}`);
    }
  };

  async createBlockedUser(createBlockedUserInput: CreateBlockedUserInput): Promise<BlockedUser> {
    const { userId } = createBlockedUserInput;
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException(`Пользователь с id ${ userId } не найден`);
    const existingBlockedUser = await this.prisma.blockedUser.findUnique({ where: { id: userId } });
    if (existingBlockedUser) throw new NotFoundException(`Пользователь с id ${ userId } уже заблокирован`);
    try {
      return this.prisma.blockedUser.create({ data: { userId } });
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new Error(`Неизвестная ошибка: ${error.message}`);
    }
  };

  async deleteBlockedUser(blockedUserId: number): Promise<BlockedUser> {
    // Удаляем все сообщения заблокированного пользователя
    await this.prisma.massage.deleteMany({
      where: { 
        blockedUserId: blockedUserId
      }
    });
    // Удаляем запись о блокировке
    return this.prisma.blockedUser.delete({ 
      where: { id: blockedUserId }
    });
  }

  async findAllMessages(): Promise<Massage[]> {
    return this.prisma.massage.findMany({
      include: {
        User: true,
        blockedUser: true
      },
      orderBy: { createdAt: 'desc' }
    });
  }

  async findMessagesByUserId(userId: number): Promise<Massage[]> {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException(`Пользователь с id ${userId} не найден`);
    }
    return this.prisma.massage.findMany({
      where: { userId },
      include: {
        User: true,
        blockedUser: true
      },
      orderBy: { createdAt: 'desc' }
    });
  }

  async createMessageByBlockedUser(
    userId: number,
    textMassage: string
  ): Promise<Massage> {
    // Проверяем, что пользователь заблокирован
    const blockedUser = await this.prisma.blockedUser.findFirst({
      where: { userId }
    });
    if (!blockedUser) {
      throw new NotFoundException(`Пользователь с id ${userId} не заблокирован`);
    }
    return this.prisma.massage.create({
      data: {
        textMassage,
        userId,
        blockedUserId: blockedUser.id,
        statusMassage: 'pending'
      }
    });
  }

  async deleteMessageById(messageId: number): Promise<Massage> {
  const message = await this.prisma.massage.findUnique({ where: { id: messageId } });
  if (!message) {
    throw new NotFoundException(`Сообщение с id ${messageId} не найдено`);
  }
  return this.prisma.massage.delete({ where: { id: messageId } });
}
}