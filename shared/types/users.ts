// Types related to users, roles, and authentication
export interface User {
    id: number;
    name: string;
    role: string;
    avatarUrl: string;
}

export interface SystemUser {
    id: number;
    fullName: string;
    nationalCode: string;
    unitId: string;
    roleId: number;
    username: string | null;
    password?: string;
    status: 'active' | 'inactive';
    forcePasswordChange: boolean;
    passwordNeverExpires: boolean;
    description?: string;
}

export interface Role {
    id: number;
    title: string;
    description: string;
    userCount: number;
    status: 'فعال' | 'غیرفعال';
}

export interface AccessLevel {
    id: number;
    title: string;
    description: string;
    roleIds: number[];
    permissions: string[];
}

    // Beneficiaries and Petty Cash Holders
    export interface Beneficiary {
        id: number;
        fullName: string;
        nationalCode: string;
    }

    // A person responsible for petty cash
    export interface PettyCashHolder {
        id: number;
        fullName: string;
        nationalCode: string;
        associatedCenterId: string | null;
        pettyCashLimit: number;
    }
