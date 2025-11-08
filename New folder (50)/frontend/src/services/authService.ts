
import type { SystemUser, Beneficiary, PettyCashHolder, Role, AccessLevel } from '../../../shared/types';
import { api } from '../../__api_mocks__';

// --- System Users ---
export const getSystemUsers = (): Promise<SystemUser[]> => {
    return api.auth.getSystemUsers();
};

export const addSystemUser = (user: Omit<SystemUser, 'id'>): Promise<SystemUser[]> => {
    return api.auth.addSystemUser(user);
}

export const updateSystemUser = (user: SystemUser): Promise<SystemUser[]> => {
    return api.auth.updateSystemUser(user);
}

export const deleteSystemUser = (userId: number): Promise<SystemUser[]> => {
    return api.auth.deleteSystemUser(userId);
}

// --- Beneficiaries ---
export const getBeneficiaries = (): Promise<Beneficiary[]> => {
    return api.auth.getBeneficiaries();
};

export const addBeneficiary = (beneficiary: Omit<Beneficiary, 'id'>): Promise<Beneficiary[]> => {
    return api.auth.addBeneficiary(beneficiary);
}

export const updateBeneficiary = (beneficiary: Beneficiary): Promise<Beneficiary[]> => {
    return api.auth.updateBeneficiary(beneficiary);
}

export const deleteBeneficiary = (beneficiaryId: number): Promise<Beneficiary[]> => {
    return api.auth.deleteBeneficiary(beneficiaryId);
}

// --- Petty Cash Holders ---
export const getPettyCashHolders = (): Promise<PettyCashHolder[]> => {
    return api.auth.getPettyCashHolders();
};

export const addPettyCashHolder = (holder: Omit<PettyCashHolder, 'id'>): Promise<PettyCashHolder[]> => {
    return api.auth.addPettyCashHolder(holder);
}

export const updatePettyCashHolder = (holder: PettyCashHolder): Promise<PettyCashHolder[]> => {
    return api.auth.updatePettyCashHolder(holder);
}

export const deletePettyCashHolder = (holderId: number): Promise<PettyCashHolder[]> => {
    return api.auth.deletePettyCashHolder(holderId);
}


// --- Roles ---
export const getRoles = (): Promise<Role[]> => {
    return api.auth.getRoles();
};

export const addRole = (role: Omit<Role, 'id'>): Promise<Role[]> => {
    return api.auth.addRole(role);
};

export const updateRole = (role: Role): Promise<Role[]> => {
    return api.auth.updateRole(role);
};

export const deleteRole = (roleId: number): Promise<Role[]> => {
    return api.auth.deleteRole(roleId);
};


// --- Access Levels ---
export const getAccessLevels = (): Promise<AccessLevel[]> => {
    return api.auth.getAccessLevels();
};

export const addAccessLevel = (level: Omit<AccessLevel, 'id'>): Promise<AccessLevel[]> => {
    return api.auth.addAccessLevel(level);
};

export const updateAccessLevel = (level: AccessLevel): Promise<AccessLevel[]> => {
    return api.auth.updateAccessLevel(level);
};

export const deleteAccessLevel = (levelId: number): Promise<AccessLevel[]> => {
    return api.auth.deleteAccessLevel(levelId);
};