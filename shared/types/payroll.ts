import type { CurrencyAmount } from './financial';

export enum PayrollStatus {
    Draft = 'پیش‌نویس',
    Paid = 'پرداخت شده',
    Canceled = 'لغو شده',
}

export interface Payroll {
    id: number;
    period: string;
    employeeCount: number;
    totalAmount: CurrencyAmount;
    status: PayrollStatus;
    paymentDate: string | null;
}

export interface PayrollItem {
    id: number;
    payrollId: number;
    employeeId: number;
    baseSalary: number;
    overtime: number;
    bonus: number;
    deductions: number;
    netPay: number;
}

export interface PayrollDetails extends Payroll {
    items: (PayrollItem & { employeeName: string; nationalCode: string })[];
}