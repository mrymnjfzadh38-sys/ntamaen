export enum LetterStatus {
    Read = 'خوانده شده',
    Unread = 'خوانده نشده',
}

export enum LetterPriority {
    Normal = 'عادی',
    Confidential = 'محرمانه',
    Urgent = 'فوری',
}

export interface LetterAttachment {
    id: number;
    fileName: string;
    fileContent: string;
    mimeType: string;
}

export interface Letter {
    id: number;
    subject: string;
    content: string;
    senderId: number;
    recipientIds: number[];
    sentDate: string;
    priority: LetterPriority;
    status: Record<number, LetterStatus>;
    letterDate: string;
    senderUnitId: string;
    recipientUnitId: string;
    signatoryId: number;
    attachments: LetterAttachment[];
}

export interface InboxLetter {
    id: number;
    subject: string;
    senderName: string;
    sentDate: string;
    priority: LetterPriority;
    status: LetterStatus;
    hasAttachment: boolean;
}

export interface LetterTemplate {
    id: number;
    name: string;
    fileName: string;
    templateBody: string;
}

export interface ComposeLetterPayload {
    initialSubject: string;
}