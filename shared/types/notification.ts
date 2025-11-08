import type { Page } from './navigation';

export interface Notification {
    id: number;
    type: 'request' | 'contract' | 'system' | 'consultation';
    title: string;
    description: string;
    timestamp: string;
    isRead: boolean;
    link?: Page;
    requestId?: string;
}