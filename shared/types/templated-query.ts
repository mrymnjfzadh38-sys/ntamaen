export type EntityType = 'project' | 'contract' | 'user';

export interface TemplatedQuery {
    id: string;
    displayText: string;
    template: string;
    entityType: EntityType;
    description: string;
    command?: string;
}