import type { CurrencyAmount } from './financial';

export interface Invoice {
    id: number;
    requestId: string;
    invoiceNumber: string;
    beneficiaryId: number;
}

export interface InvoiceItem {
    id: number;
    invoiceId: number;
    description: string;
    quantity: number;
    unitPrice: number;
    costType: string;
}

export interface InvoiceDetails extends Invoice {
    items: InvoiceItem[];
    beneficiaryName: string;
}

export interface InvoiceItemExplorerResult {
    id: number;
    description: string;
    quantity: number;
    unitPrice: number;
    totalPrice: number;
    beneficiaryName: string;
    requestingUnitName: string;
    requestDate: string;
    requestNumber: string;
    projectName: string;
    requestStatus: string;
}