import { api } from './api';

export interface Request {
  id: string;
  subject: string;
  requester: string;
  amount: number;
  createdAt: string;
  dueDate?: string;
  status: RequestStatus;
}

export type RequestStatus = 
  | 'در انتظار تایید'
  | 'در حال بررسی'
  | 'تایید نهایی'
  | 'رد شده';

export interface DashboardStats {
  pendingCount: number;
  recentCount: number;
  inProgressCount: number;
  monthlyApproved: number;
}

interface DashboardData {
  requests: Request[];
  stats: DashboardStats;
}

class RequestService {
  async getDashboardData(): Promise<DashboardData> {
    const response = await api.get('/dashboard');
    return response.data;
  }

  async createRequest(data: any): Promise<Request> {
    const response = await api.post('/requests', data);
    return response.data;
  }

  async getRequestDetails(id: string): Promise<Request> {
    const response = await api.get(`/requests/${id}`);
    return response.data;
  }
}

export const requestService = new RequestService();
