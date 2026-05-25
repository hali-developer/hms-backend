export declare class CreateContactDto {
    firstName: string;
    lastName: string;
    email?: string;
    phone?: string;
    company?: string;
    source?: string;
    status?: string;
    notes?: string;
}
export declare class RecordActivityDto {
    activityType: string;
    subject: string;
    description?: string;
    scheduledAt?: string;
}
