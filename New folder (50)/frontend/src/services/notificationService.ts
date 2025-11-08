
import { api } from '../../__api_mocks__';
import type { Notification } from '../../../shared/types';

export const getNotifications = (): Promise<Notification[]> => {
    return api.notifications.getNotifications();
};

export const markNotificationAsRead = (notificationId: number): Promise<Notification[]> => {
    return api.notifications.markNotificationAsRead(notificationId);
};

export const markAllNotificationsAsRead = (): Promise<Notification[]> => {
    return api.notifications.markAllNotificationsAsRead();
};