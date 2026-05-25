import { Module, Global } from '@nestjs/common';
import { WorkflowService } from './workflow.service';
import { WorkflowController } from './workflow.controller';
import { PrismaModule } from '../../infrastructure/database/prisma.module';
import { AclModule } from '../acl/acl.module';

@Global()
@Module({
  imports: [PrismaModule, AclModule],
  controllers: [WorkflowController],
  providers: [WorkflowService],
  exports: [WorkflowService],
})
export class WorkflowModule {}
