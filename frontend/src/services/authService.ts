import type { SystemUser } from '@shared/types';
import { api } from './api';

export const login = async (username: string, password: string): Promise<SystemUser> => {
    const response = await api.post<{ token: string; user: SystemUser }>('/login', { username, password });
    // In a real app, you'd store the token for subsequent API calls
    // For example: localStorage.setItem('authToken', response.token);
    return response.user;
};
