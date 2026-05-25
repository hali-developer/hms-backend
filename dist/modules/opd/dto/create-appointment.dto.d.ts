export declare class CreateAppointmentDto {
    patientId: string;
    doctorId: string;
    appointmentDate: string;
    startTime: string;
    endTime?: string;
    appointmentType?: string;
    tokenNumber?: number;
    reason?: string;
    notes?: string;
    consultationFee?: number;
}
