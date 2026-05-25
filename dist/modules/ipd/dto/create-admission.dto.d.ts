export declare class CreateAdmissionDto {
    patientId: string;
    bedId?: string;
    attendingDoctorId?: string;
    admissionType?: string;
    chiefComplaint?: string;
    diagnosis?: string[];
    treatmentPlan?: string;
}
export declare class DischargeAdmissionDto {
    dischargeSummary?: string;
}
