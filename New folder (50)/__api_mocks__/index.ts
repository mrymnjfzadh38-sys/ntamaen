

import * as auth from './auth';
import * as organization from './organization';
import * as requests from './requests';
import * as workflow from './workflow';
import * as projects from './projects';
import * as contracts from './contracts';
import * as ai from './ai';
import * as notifications from './notifications';
import * as templatedQueries from './templatedQueries';
import * as payroll from './payroll';
import * as reports from './reports';

// A helper to simulate network delay for API calls
const simulateApiCall = <T>(data: T, delay: number = 500): Promise<T> => {
    return new Promise(resolve => {
        setTimeout(() => {
            resolve(data);
        }, delay);
    });
};

const createApiController = <T extends Record<string, (...args: any[]) => any>>(controller: T): { [K in keyof T]: (...args: Parameters<T[K]>) => Promise<ReturnType<T[K]>> } => {
    return Object.keys(controller).reduce((acc, key) => {
        acc[key as keyof T] = (...args: Parameters<T[keyof T]>) => {
            try {
                const result = controller[key as keyof T](...args);
                return simulateApiCall(result);
            } catch (error) {
                return Promise.reject(error);
            }
        };
        return acc;
    }, {} as { [K in keyof T]: (...args: Parameters<T[K]>) => Promise<ReturnType<T[K]>> });
};

export const api = {
    auth: createApiController(auth),
    organization: createApiController(organization),
    requests: createApiController(requests),
    workflow: createApiController(workflow),
    projects: createApiController(projects),
    contracts: createApiController(contracts),
    ai: createApiController(ai),
    notifications: createApiController(notifications),
    templatedQueries: createApiController(templatedQueries),
    payroll: createApiController(payroll),
    reports: createApiController(reports),
};