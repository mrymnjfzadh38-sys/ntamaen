export interface OrganizationalUnit {
    id: string;
    title: string;
    code: string;
    managerId: number;
    parent: string | null;
}