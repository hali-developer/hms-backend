"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const event_emitter_1 = require("@nestjs/event-emitter");
const app_controller_1 = require("./app.controller");
const app_service_1 = require("./app.service");
const prisma_module_1 = require("./infrastructure/database/prisma.module");
const auth_module_1 = require("./core/auth/auth.module");
const acl_module_1 = require("./core/acl/acl.module");
const audit_module_1 = require("./core/audit/audit.module");
const finance_module_1 = require("./core/finance/finance.module");
const workflow_module_1 = require("./core/workflow/workflow.module");
const departments_module_1 = require("./modules/departments/departments.module");
const patients_module_1 = require("./modules/patients/patients.module");
const doctors_module_1 = require("./modules/doctors/doctors.module");
const facility_module_1 = require("./modules/facility/facility.module");
const services_module_1 = require("./modules/services/services.module");
const laboratory_module_1 = require("./modules/laboratory/laboratory.module");
const opd_module_1 = require("./modules/opd/opd.module");
const pharmacy_module_1 = require("./modules/pharmacy/pharmacy.module");
const ipd_module_1 = require("./modules/ipd/ipd.module");
const ot_module_1 = require("./modules/ot/ot.module");
const inventory_module_1 = require("./modules/inventory/inventory.module");
const hrm_module_1 = require("./modules/hr/hrm.module");
const crm_module_1 = require("./modules/crm/crm.module");
let AppModule = class AppModule {
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [
            config_1.ConfigModule.forRoot({ isGlobal: true }),
            event_emitter_1.EventEmitterModule.forRoot(),
            prisma_module_1.PrismaModule,
            auth_module_1.AuthModule,
            acl_module_1.AclModule,
            audit_module_1.AuditModule,
            finance_module_1.FinanceModule,
            workflow_module_1.WorkflowModule,
            departments_module_1.DepartmentsModule,
            patients_module_1.PatientsModule,
            doctors_module_1.DoctorsModule,
            facility_module_1.FacilityModule,
            services_module_1.ServicesModule,
            laboratory_module_1.LaboratoryModule,
            opd_module_1.OpdModule,
            pharmacy_module_1.PharmacyModule,
            ipd_module_1.IpdModule,
            ot_module_1.OtModule,
            inventory_module_1.InventoryModule,
            hrm_module_1.HrmModule,
            crm_module_1.CrmModule,
        ],
        controllers: [app_controller_1.AppController],
        providers: [app_service_1.AppService],
    })
], AppModule);
//# sourceMappingURL=app.module.js.map