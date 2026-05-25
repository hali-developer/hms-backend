import { Module, Global } from '@nestjs/common';
import { AclService } from './acl.service';
import { AclController } from './acl.controller';
import { PrismaModule } from '../../infrastructure/database/prisma.module';

@Global()
@Module({
  imports: [PrismaModule],
  controllers: [AclController],
  providers: [AclService],
  exports: [AclService],
})
export class AclModule {}
