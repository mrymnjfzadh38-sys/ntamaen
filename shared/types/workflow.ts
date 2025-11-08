// Types related to workflow and requests
import type { CurrencyAmount } from './financial';
import type { InvoiceDetails } from './invoice';

export enum RequestStatus {
    InProgress = 'در حال بررسی',
    Pending = 'در انتظار تایید',
    Rejected = 'رد شده',
    Completed = 'تایید نهایی',
}

export interface Request {
    id: string;
    subject: string;
    applicant: string;
    amount: CurrencyAmount;
    date: string;
    deadline: string | null;
    status: RequestStatus;
    projectId?: number;
    contractId?: number;
    originalApplicantId: number;
    currentStepOwnerId: number;
    isConsultation?: boolean;
    lastModified: string;
    requestTypeId: number;
    workflowId: number;
}

export interface Workflow {
    id: number;
    name: string;
    steps: { name: string; responsible: string }[];
    requirements?: string[];
    icon: string;
}

export interface RequestType {
    id: number;
    title: string;
    deadline: number | null;
    attachedFileRequired: boolean;
    workflowId: number;
}

export interface WorkflowStepState {
    name: string;
    status: 'completed' | 'current' | 'pending';
    actor?: string;
}

export interface Rejection {
    stepName: string;
    rejectedBy: string;
    reason: string;
    date: string;
}

export interface Consultation {
    id: number;
    requestId: string;
    fromUserId: number;
    toUserId: number;
    question: string;
    answer: string | null;
    status: 'pending' | 'answered';
    questionDate: string;
    answerDate: string | null;
}

export interface RequestDetails extends Request {
    requestingUnit: string;
    creditSource: string;
    invoices: InvoiceDetails[];
    workflow: {
        steps: WorkflowStepState[];
        currentActionBy: string;
    };
    rejectionHistory: Rejection[];
    consultations: (Consultation & {fromUserName: string, toUserName: string})[];
}