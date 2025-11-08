import type { CurrencyAmount } from './financial';
import type { RequestStatus } from './workflow';

export interface Project {
    id: number;
    name: string;
    budget: CurrencyAmount;
    spentAmount: CurrencyAmount;
    orgUnitId: string;
    startDate: string;
    financialResourceId: number;
}

export enum TaskStatus {
    Completed = 'تکمیل شده',
    InProgress = 'در حال انجام',
    NotStarted = 'شروع نشده',
    Blocked = 'مسدود شده',
}

export interface Task {
    id: number;
    title: string;
    responsible: string;
    status: TaskStatus;
    progress: number;
    lastUpdate: string;
    deadline: string | null;
}

export interface ProjectFinancialSummary {
    labels: string[];
    datasets: [
        {
            label: 'بودجه کل';
            data: number[];
            backgroundColor: string;
        },
        {
            label: 'مبلغ هزینه شده';
            data: number[];
            backgroundColor: string;
        }
    ]
}

export interface StatusDistribution {
    labels: string[];
    datasets: [{
        data: number[];
        backgroundColor: string[];
    }]
}

export interface MonthlyRequestVolume {
    labels: string[];
    datasets: [{
        label: 'تعداد درخواست‌ها';
        data: number[];
        borderColor: string;
        tension: number;
    }]
}