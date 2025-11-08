// Financial types
export interface BankAccount {
    id: number;
    bankName: string;
    accountNumber: string;
    iban: string;
    ownerId: number | null;
    ownerType: 'user' | 'beneficiary' | 'pettyCash' | null;
}

export interface CurrencyAmount {
    rial: number;
    usd: number;
    eur: number;
}

export interface FinancialResource {
    id: number;
    name: string;
}

export interface FundInjection {
    id: number;
    projectId: number;
    amount: CurrencyAmount;
    allocationNumber: string;
    allocationDate: string;
    financialResourceId: number;
}