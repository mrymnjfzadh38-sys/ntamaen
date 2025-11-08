import { db } from '../db';

export const getRequests = () => db.requests ? db.requests.get() : [];
export const getRequestDetails = (id: string) => ({ id, subject: 'mock', invoices: [], workflow: { steps: [] } });
export const addRequest = (requestData:any, invoicesData:any) => ({ ...requestData, id: `SR-${Date.now()}` });
export const deleteRequest = (id:string) => ({});
export const approveRequestStep = (id:string) => ({ success: true });
export const rejectRequest = (id:string, reason:string) => ({ success: true });
export const askForConsultation = (id:string, toUserIds:number[], question:string) => ({ success: true });
export const resubmitRequest = (requestData:any, invoicesData:any) => ({ success: true });
export const getConsultations = () => ([]);
export const answerConsultation = (id:number, answer:string) => ({ success: true });
