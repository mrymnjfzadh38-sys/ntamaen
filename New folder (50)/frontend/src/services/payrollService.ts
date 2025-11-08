import { api } from '../../__api_mocks__';
import type { Payroll, PayrollDetails } from '../../../shared/types';

export const getPayrolls = (): Promise<Payroll[]> => {
    return api.payroll.getPayrolls();
};

export const getPayrollDetails = (payrollId: number): Promise<PayrollDetails> => {
    return api.payroll.getPayrollDetails(payrollId);
};
