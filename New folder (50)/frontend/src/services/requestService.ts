
import type { Request } from '../../../shared/types';
import { api } from '../../__api_mocks__';

export const getRequests = (): Promise<Request[]> => {
    return api.requests.getRequests();
};