

import { api } from '../../__api_mocks__';
import type { ProjectFinancialSummary, StatusDistribution, MonthlyRequestVolume, InvoiceItemExplorerResult } from '../../../shared/types';

export const getProjectFinancialSummary = (): Promise<ProjectFinancialSummary> => {
    return api.reports.getProjectFinancialSummary();
};

export const getStatusDistribution = (): Promise<StatusDistribution> => {
    return api.reports.getStatusDistribution();
};

export const getMonthlyRequestVolume = (): Promise<MonthlyRequestVolume> => {
    return api.reports.getMonthlyRequestVolume();
};

export const searchInvoiceItems = (filters: any): Promise<InvoiceItemExplorerResult[]> => {
    return api.reports.searchInvoiceItems(filters);
};
