
import type { Request } from '../shared/types';
import { initialRequests } from './db';

// Note: This data is not persisted in sessionStorage yet as there's no mutation logic.
export const getRequests = (): Request[] => {
    return initialRequests;
};