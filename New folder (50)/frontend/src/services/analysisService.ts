import { api } from '../../__api_mocks__';
import type { TemplatedQuery } from '../../../shared/types';

export const getAnalysis = (question: string): Promise<string> => {
    return api.ai.getAnalysis(question);
};

export const getTemplates = (): Promise<TemplatedQuery[]> => {
    return api.templatedQueries.getTemplates();
};
