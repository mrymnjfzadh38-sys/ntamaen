// A simple wrapper for fetch to handle common cases like JSON parsing and errors.

// In development we talk directly to the users service to avoid gateway/proxy
// issues seen while iterating locally. In production (or when not in Vite dev),
// fall back to the relative `/api` base so the deployed gateway handles routing.
// Pick direct users service in development so the browser talks to
// http://localhost:3001/api (bypassing gateway) while iterating locally.
const isDev = (typeof import.meta !== 'undefined' && (import.meta as any).env)
    ? Boolean((import.meta as any).env.DEV)
    : false;
const API_BASE_URL = isDev ? 'http://localhost:3001/api' : '/api';

const handleResponse = async (response: Response) => {
    if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: response.statusText }));
        throw new Error(errorData.message || 'An API error occurred');
    }
    // Handle 204 No Content response for DELETE requests
    if (response.status === 204) {
        return;
    }
    const contentType = response.headers.get("content-type");
    if (contentType && contentType.indexOf("application/json") !== -1) {
        return response.json();
    }
    return response.text();
};

export const api = {
    get: async <T>(endpoint: string): Promise<T> => {
        const response = await fetch(`${API_BASE_URL}${endpoint}`);
        return handleResponse(response);
    },
    post: async <T>(endpoint: string, body: any): Promise<T> => {
        const response = await fetch(`${API_BASE_URL}${endpoint}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body),
        });
        return handleResponse(response);
    },
    put: async <T>(endpoint: string, body: any): Promise<T> => {
        const response = await fetch(`${API_BASE_URL}${endpoint}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body),
        });
        return handleResponse(response);
    },
    del: async <T>(endpoint: string): Promise<T | void> => {
        const response = await fetch(`${API_BASE_URL}${endpoint}`, {
            method: 'DELETE',
        });
        return handleResponse(response);
    },
};
