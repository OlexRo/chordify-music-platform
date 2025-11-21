// Логика инициализации и уничтожения модуля
import {
	Injectable,
	OnModuleInit,
	OnModuleDestroy
} from '@nestjs/common';
// Модуля для работы с ORM
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
	async onModuleInit() {
		await this.$connect();
	};
	async onModuleDestroy() {
		await this.$disconnect();
	};
}