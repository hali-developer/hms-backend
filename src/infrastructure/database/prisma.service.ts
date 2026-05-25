import {
  Injectable,
  OnModuleInit,
  OnModuleDestroy,
  Logger,
} from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  private readonly logger = new Logger(PrismaService.name);

  constructor() {
    super({
      log: [
        { emit: 'event', level: 'query' },
        { emit: 'stdout', level: 'info' },
        { emit: 'stdout', level: 'warn' },
        { emit: 'stdout', level: 'error' },
      ],
    });
  }

  async onModuleInit(): Promise<void> {
    await this.$connect();
    this.logger.log('Prisma connected to database');

    // Setup global prototype serialization for BigInt in case any serialize functions fall back
    (BigInt.prototype as any).toJSON = function () {
      return this.toString();
    };

    // Listen to query events in development if needed
    if (process.env.NODE_ENV !== 'production') {
      (this as any).$on('query', (e: any) => {
        this.logger.debug(
          `Query: ${e.query} -- Params: ${e.params} -- Duration: ${e.duration}ms`,
        );
      });
    }
  }

  async onModuleDestroy(): Promise<void> {
    await this.$disconnect();
    this.logger.log('Prisma disconnected from database');
  }

  /**
   * Helper to perform soft-delete mutations
   */
  async softDelete(
    model: string,
    id: bigint | string,
    userId?: bigint,
  ): Promise<any> {
    const modelName = model.charAt(0).toLowerCase() + model.slice(1);
    if (!(this as any)[modelName]) {
      throw new Error(`Model ${model} does not exist on Prisma Client`);
    }

    return (this as any)[modelName].update({
      where: { id },
      data: {
        deletedAt: new Date(),
        updatedBy: userId,
      },
    });
  }
}
