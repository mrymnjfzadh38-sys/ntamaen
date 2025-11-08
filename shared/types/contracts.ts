import type { CurrencyAmount } from './financial';

export enum ContractStatus {
    Active = 'فعال',
    Pending = 'در دست بررسی',
    Archived = 'آرشیو شده',
}

export interface Contract {
    id: number;
    contractNumber: string;
    title: string;
    party: string;
    amount: number | null;
    endDate: string;
    status: ContractStatus;
}

export interface ContractDetails extends Contract {
    manualContractNumber: string;
    employer: string;
    ourRole: 'payer' | 'payee';
    contractType: string;
    category: string;
    projectType: string;
    relatedCenter: string;
    startDate: string;
    guarantees: Guarantee[];
    payments: Payment[];
    addendums: Addendum[];
    attachments: Attachment[];
}

export interface Payment {
    id: number;
    contractId: number;
    type: string;
    date: string;
    amount: CurrencyAmount;
    description: string;
    referenceNumber: string;
}

export interface Guarantee {
    id: number;
    contractId: number;
    type: string;
    issuer: string;
    referenceNumber: string;
    amount: CurrencyAmount;
    issueDate: string;
    expiryDate: string;
    relatedCenter: string;
}

export interface Addendum {
    id: number;
    contractId: number;
    type: string;
    date: string;
    number: string;
    amountChange: CurrencyAmount;
    description: string;
}

export interface Attachment {
    id: number;
    contractId: number;
    fileName: string;
    fileType: string;
    uploadDate: string;
}