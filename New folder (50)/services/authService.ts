import type { SystemUser } from '../types';
import { api } from './api';

export const login = (username: string, password: string): Promise<{ user: SystemUser; token: string }> => {
    return api.post<{ user: SystemUser; token: string }>('/auth/login', { username, password });
};
