import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './infrastructure/database/prisma.module';
import { AuthModule } from './core/auth/auth.module';
import { AclModule } from './core/acl/acl.module';
import { AuditModule } from './core/audit/audit.module';
import { FinanceModule } from './core/finance/finance.module';
import { WorkflowModule } from './core/workflow/workflow.module';
import { DepartmentsModule } from './modules/departments/departments.module';
import { PatientsModule } from './modules/patients/patients.module';
import { DoctorsModule } from './modules/doctors/doctors.module';
import { FacilityModule } from './modules/facility/facility.module';
import { ServicesModule } from './modules/services/services.module';
import { LaboratoryModule } from './modules/laboratory/laboratory.module';
import { OpdModule } from './modules/opd/opd.module';
import { PharmacyModule } from './modules/pharmacy/pharmacy.module';
import { IpdModule } from './modules/ipd/ipd.module';
import { OtModule } from './modules/ot/ot.module';
import { InventoryModule } from './modules/inventory/inventory.module';
import { HrmModule } from './modules/hr/hrm.module';
import { CrmModule } from './modules/crm/crm.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    EventEmitterModule.forRoot(),
    PrismaModule,
    AuthModule,
    AclModule,
    AuditModule,
    FinanceModule,
    WorkflowModule,
    DepartmentsModule,
    PatientsModule,
    DoctorsModule,
    FacilityModule,
    ServicesModule,
    LaboratoryModule,
    OpdModule,
    PharmacyModule,
    IpdModule,
    OtModule,
    InventoryModule,
    HrmModule,
    CrmModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
