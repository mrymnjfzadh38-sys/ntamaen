import { SystemUser, Beneficiary, PettyCashHolder, Role } from '../../../types';

export {
    SystemUser,
    Beneficiary,
    PettyCashHolder,
    Role
};

export interface AuthResponse {
    user: Omit<SystemUser, "password">;
    token: string;
}