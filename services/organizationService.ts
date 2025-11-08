import type { OrganizationalUnit } from '../types';
import { api } from './api';

export const getOrgUnits = (): Promise<OrganizationalUnit[]> => {
    return api.get<OrganizationalUnit[]>('/organizations');
};

export const addOrgUnit = async (unit: Omit<OrganizationalUnit, 'id'>): Promise<OrganizationalUnit[]> => {
    await api.post<OrganizationalUnit>('/organizations', unit);
    return getOrgUnits();
};

export const updateOrgUnit = async (unit: OrganizationalUnit): Promise<OrganizationalUnit[]> => {
    await api.put<OrganizationalUnit>(`/organizations/${unit.id}`, unit);
    return getOrgUnits();
};

export const deleteOrgUnit = async (unitId: string): Promise<OrganizationalUnit[]> => {
    await api.del(`/organizations/${unitId}`);
    return getOrgUnits();
};