import { Pool } from 'pg';
import {
    SystemUser, Beneficiary, PettyCashHolder, Role,
    OrganizationalUnit, Request, Workflow, BankAccount,
    AccessLevel, Project, FinancialResource, Task,
    Contract, Payment, Guarantee, Addendum, Attachment,
    ContractDetails, Notification, Payroll, PayrollItem,
    Invoice, InvoiceItem, FundInjection, Letter,
    LetterTemplate, RequestType, Consultation, Rejection
} from '../shared/types';

// Minimal initial mock data defaults (empty arrays/objects) so controllers can
// use the synchronous in-memory API without requiring large imports.
// These can be populated later from db.ts.bak or a fixtures file.
const initialSystemUsers: SystemUser[] = [];
const initialBeneficiaries: Beneficiary[] = [];
const initialPettyCashHolders: PettyCashHolder[] = [];
const initialBankAccounts: BankAccount[] = [];
const initialAccessLevels: AccessLevel[] = [];
const initialProjects: Project[] = [];
const initialFinancialResources: FinancialResource[] = [];
const initialFundInjections: FundInjection[] = [];
const initialTasks: Task[] = [];
const initialContracts: ContractDetails[] = [];
const initialPayments: Payment[] = [];
const initialGuarantees: Guarantee[] = [];
const initialAddendums: Addendum[] = [];
const initialAttachments: Attachment[] = [];
const initialNotifications: Notification[] = [];
const initialPayrolls: Payroll[] = [];
const initialPayrollItems: PayrollItem[] = [];
const initialInvoices: Invoice[] = [];
const initialInvoiceItems: InvoiceItem[] = [];
const initialLetters: Letter[] = [];
const initialLetterTemplates: LetterTemplate[] = [];
const initialRoles: Role[] = [];
const initialOrgUnits: OrganizationalUnit[] = [];
const initialRequests: Request[] = [];
const initialWorkflows: Workflow[] = [];
const initialRequestTypes: RequestType[] = [];
const initialConsultations: Consultation[] = [];
const initialRejections: (Rejection & { requestId: string })[] = [];

// Database connection pool
let pgPool: Pool | null = null;
const hasRealDb = !!process.env.DATABASE_URL;

// Storage Keys
const SYSTEM_USERS_STORAGE_KEY = 'mockSystemUsers';
const BENEFICIARIES_STORAGE_KEY = 'mockBeneficiaries';
const PETTY_CASH_HOLDERS_STORAGE_KEY = 'mockPettyCashHolders';
const BANK_ACCOUNTS_STORAGE_KEY = 'mockBankAccounts';
const ACCESS_LEVELS_STORAGE_KEY = 'mockAccessLevels';
const PROJECTS_STORAGE_KEY = 'mockProjects';
const FINANCIAL_RESOURCES_STORAGE_KEY = 'mockFinancialResources';
const FUND_INJECTIONS_STORAGE_KEY = 'mockFundInjections';
const TASKS_STORAGE_KEY = 'mockTasks';
const CONTRACTS_STORAGE_KEY = 'mockContracts';
const PAYMENTS_STORAGE_KEY = 'mockPayments';
const GUARANTEES_STORAGE_KEY = 'mockGuarantees';
const ADDENDUMS_STORAGE_KEY = 'mockAddendums';
const ATTACHMENTS_STORAGE_KEY = 'mockAttachments';
const NOTIFICATIONS_STORAGE_KEY = 'mockNotifications';
const PAYROLLS_STORAGE_KEY = 'mockPayrolls';
const PAYROLL_ITEMS_STORAGE_KEY = 'mockPayrollItems';
const INVOICES_STORAGE_KEY = 'mockInvoices';
const INVOICE_ITEMS_STORAGE_KEY = 'mockInvoiceItems';
const LETTERS_STORAGE_KEY = 'mockLetters';
const LETTER_TEMPLATES_STORAGE_KEY = 'mockLetterTemplates';
const ROLES_STORAGE_KEY = 'mockRoles';
const ORG_UNITS_STORAGE_KEY = 'mockOrgUnits';
const REQUESTS_STORAGE_KEY = 'mockRequests';
const WORKFLOWS_STORAGE_KEY = 'mockWorkflows';
const REQUEST_COUNTERS_STORAGE_KEY = 'mockRequestCounters';
const REQUEST_TYPES_STORAGE_KEY = 'mockRequestTypes';
const CONSULTATIONS_STORAGE_KEY = 'mockConsultations';
const REJECTIONS_STORAGE_KEY = 'mockRejections';

// In-memory store as fallback
const inMemoryStore = new Map<string, any>();
let isInitialized = false;

// Helper function to safely stringify objects for Postgres JSONB
const safeJsonStringify = (obj: any): string => {
    try {
        // Convert values to proper JSON format and handle special cases
        const processed = JSON.parse(JSON.stringify(obj, (_key, value) => {
            if (value === undefined) return null;
            return value;
        }));
        return JSON.stringify(processed);
    } catch (err) {
        console.error('Error stringifying object:', err);
        throw err;
    }
};

// Initialize database connections and tables
const initializeDb = async () => {
    if (isInitialized) return;

    if (hasRealDb) {
        try {
            pgPool = new Pool({
                connectionString: process.env.DATABASE_URL,
                connectionTimeoutMillis: 5000,
                // Reduce pool size for local development to avoid exhausting
                // Postgres max connections when many services start in parallel.
                max: Number(process.env.DB_POOL_MAX) || 2,
                ssl: false // Set to true for production if needed
            });

            // Test connection
            const client = await pgPool.connect();
            client.release();
            console.log('[Real DB] Successfully connected to PostgreSQL');

            // Create kv_store table with proper JSONB support
            await pgPool.query(`
                CREATE TABLE IF NOT EXISTS kv_store (
                    key TEXT PRIMARY KEY,
                    value JSONB,
                    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
                    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
                )
            `);

            // If an older kv_store table exists without `updated_at`, add it.
            await pgPool.query(`
                ALTER TABLE IF EXISTS kv_store
                ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
            `);

            // Load existing values from database
            const result = await pgPool.query('SELECT key, value FROM kv_store');
            if (result?.rows) {
                for (const row of result.rows) {
                    inMemoryStore.set(row.key, row.value);
                }
            }

            // Ensure all initial keys exist in DB
            const upserts = Object.entries(getInitialData()).map(([key, value]) => {
                const jsonValue = safeJsonStringify(value);
                // Avoid assuming the presence of updated_at in older DBs by
                // inserting only key/value and relying on DEFAULT for timestamps.
                return pgPool!.query(
                    `INSERT INTO kv_store(key, value) 
                     VALUES($1, $2::jsonb) 
                     ON CONFLICT (key) DO NOTHING`,
                    [key, jsonValue]
                );
            });

            await Promise.all(upserts);
            console.log('[Real DB] Database initialization complete');

        } catch (err) {
            console.error('[Real DB] Error initializing database:', err);
            pgPool = null;
        }
    } else {
        console.log('[Mock DB] Using in-memory store');
        // Initialize in-memory store with initial data
        Object.entries(getInitialData()).forEach(([key, value]) => {
            if (!inMemoryStore.has(key)) {
                inMemoryStore.set(key, value);
            }
        });
    }

    isInitialized = true;
};

// Get initial data for all collections
const getInitialData = () => ({
    [SYSTEM_USERS_STORAGE_KEY]: initialSystemUsers,
    [BENEFICIARIES_STORAGE_KEY]: initialBeneficiaries,
    [PETTY_CASH_HOLDERS_STORAGE_KEY]: initialPettyCashHolders,
    [BANK_ACCOUNTS_STORAGE_KEY]: initialBankAccounts,
    [ACCESS_LEVELS_STORAGE_KEY]: initialAccessLevels,
    [PROJECTS_STORAGE_KEY]: initialProjects,
    [FINANCIAL_RESOURCES_STORAGE_KEY]: initialFinancialResources,
    [FUND_INJECTIONS_STORAGE_KEY]: initialFundInjections,
    [TASKS_STORAGE_KEY]: initialTasks,
    [CONTRACTS_STORAGE_KEY]: initialContracts,
    [PAYMENTS_STORAGE_KEY]: initialPayments,
    [GUARANTEES_STORAGE_KEY]: initialGuarantees,
    [ADDENDUMS_STORAGE_KEY]: initialAddendums,
    [ATTACHMENTS_STORAGE_KEY]: initialAttachments,
    [NOTIFICATIONS_STORAGE_KEY]: initialNotifications,
    [PAYROLLS_STORAGE_KEY]: initialPayrolls,
    [PAYROLL_ITEMS_STORAGE_KEY]: initialPayrollItems,
    [INVOICES_STORAGE_KEY]: initialInvoices,
    [INVOICE_ITEMS_STORAGE_KEY]: initialInvoiceItems,
    [LETTERS_STORAGE_KEY]: initialLetters,
    [LETTER_TEMPLATES_STORAGE_KEY]: initialLetterTemplates,
    [ROLES_STORAGE_KEY]: initialRoles,
    [ORG_UNITS_STORAGE_KEY]: initialOrgUnits,
    [REQUESTS_STORAGE_KEY]: initialRequests,
    [WORKFLOWS_STORAGE_KEY]: initialWorkflows,
    [REQUEST_COUNTERS_STORAGE_KEY]: {},
    [REQUEST_TYPES_STORAGE_KEY]: initialRequestTypes,
    [CONSULTATIONS_STORAGE_KEY]: initialConsultations,
    [REJECTIONS_STORAGE_KEY]: initialRejections,
});

// Generic database operations
// Synchronous getter for in-memory mock store.
// We intentionally do NOT await database initialization here so existing
// controllers that expect immediate arrays keep working. When a real DB is
// configured, `initializeDb` will populate `inMemoryStore` and `saveToDb`
// will persist updates asynchronously.
const getFromDb = <T>(key: string, initialData: T): T => {
    return inMemoryStore.has(key) ? (inMemoryStore.get(key) as T) : initialData;
};

const saveToDb = async <T>(key: string, data: T): Promise<void> => {
    await initializeDb();
    inMemoryStore.set(key, data);

    if (pgPool) {
        try {
            const jsonData = safeJsonStringify(data);
            await pgPool.query(
                `INSERT INTO kv_store(key, value) 
                 VALUES($1, $2::jsonb) 
                 ON CONFLICT (key) 
                 DO UPDATE SET value = EXCLUDED.value, updated_at = CURRENT_TIMESTAMP`,
                [key, jsonData]
            );
            console.log(`[Real DB] Successfully persisted key: ${key}`);
        } catch (err) {
            console.error('[Real DB] Failed to persist key', key, err);
            // Retry once after delay
            setTimeout(async () => {
                if (pgPool) {
                    try {
                        const jsonData = safeJsonStringify(data);
                        await pgPool.query(
                            `INSERT INTO kv_store(key, value, updated_at) 
                             VALUES($1, $2::jsonb, CURRENT_TIMESTAMP) 
                             ON CONFLICT (key) 
                             DO UPDATE SET value = EXCLUDED.value, updated_at = CURRENT_TIMESTAMP`,
                            [key, jsonData]
                        );
                    } catch (retryErr) {
                        console.error('[Real DB] Retry failed for key', key, retryErr);
                    }
                }
            }, 1000);
        }
    }
};

// Cleanup function
export const shutdownDb = async () => {
    if (pgPool) {
        try {
            await pgPool.end();
            console.log('[Real DB] PostgreSQL connection pool closed successfully');
        } catch (err) {
            console.error('[Real DB] Error closing PostgreSQL connection pool:', err);
        }
    }
    inMemoryStore.clear();
    isInitialized = false;
    console.log('[Mock DB] In-memory store cleared');
};

// Handle process termination
process.on('SIGTERM', () => shutdownDb());
process.on('SIGINT', () => shutdownDb());

// Export database interface
export const db = {
    systemUsers: {
        get: () => getFromDb<SystemUser[]>(SYSTEM_USERS_STORAGE_KEY, initialSystemUsers),
        set: (data: SystemUser[]) => saveToDb(SYSTEM_USERS_STORAGE_KEY, data),
    },
    beneficiaries: {
        get: () => getFromDb<Beneficiary[]>(BENEFICIARIES_STORAGE_KEY, initialBeneficiaries),
        set: (data: Beneficiary[]) => saveToDb(BENEFICIARIES_STORAGE_KEY, data),
    },
    pettyCashHolders: {
        get: () => getFromDb<PettyCashHolder[]>(PETTY_CASH_HOLDERS_STORAGE_KEY, initialPettyCashHolders),
        set: (data: PettyCashHolder[]) => saveToDb(PETTY_CASH_HOLDERS_STORAGE_KEY, data),
    },
    bankAccounts: {
        get: () => getFromDb<BankAccount[]>(BANK_ACCOUNTS_STORAGE_KEY, initialBankAccounts),
        set: (data: BankAccount[]) => saveToDb(BANK_ACCOUNTS_STORAGE_KEY, data),
    },
    accessLevels: {
        get: () => getFromDb<AccessLevel[]>(ACCESS_LEVELS_STORAGE_KEY, initialAccessLevels),
        set: (data: AccessLevel[]) => saveToDb(ACCESS_LEVELS_STORAGE_KEY, data),
    },
    projects: {
        get: () => getFromDb<Project[]>(PROJECTS_STORAGE_KEY, initialProjects),
        set: (data: Project[]) => saveToDb(PROJECTS_STORAGE_KEY, data),
    },
    financialResources: {
        get: () => getFromDb<FinancialResource[]>(FINANCIAL_RESOURCES_STORAGE_KEY, initialFinancialResources),
        set: (data: FinancialResource[]) => saveToDb(FINANCIAL_RESOURCES_STORAGE_KEY, data),
    },
    fundInjections: {
        get: () => getFromDb<FundInjection[]>(FUND_INJECTIONS_STORAGE_KEY, initialFundInjections),
        set: (data: FundInjection[]) => saveToDb(FUND_INJECTIONS_STORAGE_KEY, data),
    },
    tasks: {
        get: () => getFromDb<Task[]>(TASKS_STORAGE_KEY, initialTasks),
        set: (data: Task[]) => saveToDb(TASKS_STORAGE_KEY, data),
    },
    contracts: {
        get: () => getFromDb<ContractDetails[]>(CONTRACTS_STORAGE_KEY, initialContracts),
        set: (data: ContractDetails[]) => saveToDb(CONTRACTS_STORAGE_KEY, data),
    },
    payments: {
        get: () => getFromDb<Payment[]>(PAYMENTS_STORAGE_KEY, initialPayments),
        set: (data: Payment[]) => saveToDb(PAYMENTS_STORAGE_KEY, data),
    },
    guarantees: {
        get: () => getFromDb<Guarantee[]>(GUARANTEES_STORAGE_KEY, initialGuarantees),
        set: (data: Guarantee[]) => saveToDb(GUARANTEES_STORAGE_KEY, data),
    },
    addendums: {
        get: () => getFromDb<Addendum[]>(ADDENDUMS_STORAGE_KEY, initialAddendums),
        set: (data: Addendum[]) => saveToDb(ADDENDUMS_STORAGE_KEY, data),
    },
    attachments: {
        get: () => getFromDb<Attachment[]>(ATTACHMENTS_STORAGE_KEY, initialAttachments),
        set: (data: Attachment[]) => saveToDb(ATTACHMENTS_STORAGE_KEY, data),
    },
    notifications: {
        get: () => getFromDb<Notification[]>(NOTIFICATIONS_STORAGE_KEY, initialNotifications),
        set: (data: Notification[]) => saveToDb(NOTIFICATIONS_STORAGE_KEY, data),
    },
    payrolls: {
        get: () => getFromDb<Payroll[]>(PAYROLLS_STORAGE_KEY, initialPayrolls),
        set: (data: Payroll[]) => saveToDb(PAYROLLS_STORAGE_KEY, data),
    },
    payrollItems: {
        get: () => getFromDb<PayrollItem[]>(PAYROLL_ITEMS_STORAGE_KEY, initialPayrollItems),
        set: (data: PayrollItem[]) => saveToDb(PAYROLL_ITEMS_STORAGE_KEY, data),
    },
    invoices: {
        get: () => getFromDb<Invoice[]>(INVOICES_STORAGE_KEY, initialInvoices),
        set: (data: Invoice[]) => saveToDb(INVOICES_STORAGE_KEY, data),
    },
    invoiceItems: {
        get: () => getFromDb<InvoiceItem[]>(INVOICE_ITEMS_STORAGE_KEY, initialInvoiceItems),
        set: (data: InvoiceItem[]) => saveToDb(INVOICE_ITEMS_STORAGE_KEY, data),
    },
    letters: {
        get: () => getFromDb<Letter[]>(LETTERS_STORAGE_KEY, initialLetters),
        set: (data: Letter[]) => saveToDb(LETTERS_STORAGE_KEY, data),
    },
    letterTemplates: {
        get: () => getFromDb<LetterTemplate[]>(LETTER_TEMPLATES_STORAGE_KEY, initialLetterTemplates),
        set: (data: LetterTemplate[]) => saveToDb(LETTER_TEMPLATES_STORAGE_KEY, data),
    },
    roles: {
        get: () => getFromDb<Role[]>(ROLES_STORAGE_KEY, initialRoles),
        set: (data: Role[]) => saveToDb(ROLES_STORAGE_KEY, data),
    },
    orgUnits: {
        get: () => getFromDb<OrganizationalUnit[]>(ORG_UNITS_STORAGE_KEY, initialOrgUnits),
        set: (data: OrganizationalUnit[]) => saveToDb(ORG_UNITS_STORAGE_KEY, data),
    },
    requests: {
        get: () => getFromDb<Request[]>(REQUESTS_STORAGE_KEY, initialRequests),
        set: (data: Request[]) => saveToDb(REQUESTS_STORAGE_KEY, data),
    },
    workflows: {
        get: () => getFromDb<Workflow[]>(WORKFLOWS_STORAGE_KEY, initialWorkflows),
        set: (data: Workflow[]) => saveToDb(WORKFLOWS_STORAGE_KEY, data),
    },
    requestTypes: {
        get: () => getFromDb<RequestType[]>(REQUEST_TYPES_STORAGE_KEY, initialRequestTypes),
        set: (data: RequestType[]) => saveToDb(REQUEST_TYPES_STORAGE_KEY, data),
    },
    consultations: {
        get: () => getFromDb<Consultation[]>(CONSULTATIONS_STORAGE_KEY, initialConsultations),
        set: (data: Consultation[]) => saveToDb(CONSULTATIONS_STORAGE_KEY, data),
    },
    rejections: {
        get: () => getFromDb<(Rejection & { requestId: string })[]>(REJECTIONS_STORAGE_KEY, initialRejections),
        set: (data: (Rejection & { requestId: string })[]) => saveToDb(REJECTIONS_STORAGE_KEY, data),
    },
    requestCounters: {
        get: () => getFromDb<Record<string, number>>(REQUEST_COUNTERS_STORAGE_KEY, {}),
        set: (data: Record<string, number>) => saveToDb(REQUEST_COUNTERS_STORAGE_KEY, data),
    }
};

// Initialize database on module load
initializeDb().catch(err => {
    console.error('Failed to initialize database:', err);
});