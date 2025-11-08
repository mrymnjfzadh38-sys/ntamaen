import { db } from '../db';
export const getNotifications = () => db.notifications.get();
export const markNotificationAsRead = (id:number) => ({ success: true });
export const markAllNotificationsAsRead = () => ({ success: true });
