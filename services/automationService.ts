import { LetterTemplate } from '../types';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001/api';

// Letter Templates API calls
export const getLetterTemplates = async (): Promise<LetterTemplate[]> => {
    const response = await fetch(`${API_BASE_URL}/letter-templates`);
    if (!response.ok) throw new Error('Failed to fetch letter templates');
    return response.json();
};

export const addLetterTemplate = async (template: Omit<LetterTemplate, 'id'>): Promise<LetterTemplate[]> => {
    const response = await fetch(`${API_BASE_URL}/letter-templates`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(template),
    });
    if (!response.ok) throw new Error('Failed to add letter template');
    return response.json();
};

export const deleteLetterTemplate = async (id: number): Promise<LetterTemplate[]> => {
    const response = await fetch(`${API_BASE_URL}/letter-templates/${id}`, {
        method: 'DELETE',
    });
    if (!response.ok) throw new Error('Failed to delete letter template');
    return response.json();
};