export declare class CreateTicketDto {
    subject: string;
    description: string;
    priority?: string;
    category?: string;
}
export declare class AddCommentDto {
    content: string;
    isInternal?: boolean;
}
