

export type Page = 
  | 'DASHBOARD' 
  | 'ORG_STRUCTURE' 
  | 'PERSONS' 
  | 'ROLES' 
  | 'REQUEST_TYPES' 
  | 'WORKFLOWS'
  | 'NEW_REQUEST'
  | 'PROJECTS'
  | 'CONTRACTS'
  | 'PAYROLL'
  | 'REPORTS'
  | 'INVOICE_EXPLORER'
  | 'AUTOMATION'
  | 'WORK_MEASUREMENT'
  | 'BANK_ACCOUNTS'
  | 'ACCESS_LEVELS'
  | 'FINANCIAL_RESOURCES'
  | 'AI_ANALYST';

export type EntityType = 'project' | 'contract' | 'user';

export interface TemplatedQuery {
  id: string;
  displayText: string;
  template: string;
  entityType: EntityType;
  description: string;
  command: string;
}

export interface User {
  id: number;
  name: string;
  role: string;
  avatarUrl: string;
}

export interface OrganizationalUnit {
  id: string;
  title: string;
  code: string;
  manager: string;
  parent: string | null;
}

// Renamed from Person, this represents a user who can log in.
export interface SystemUser {
  id: number;
  fullName: string;
  nationalCode: string;
  unitId: string; // link to OrganizationalUnit
  roleId: number; // link to Role
}

// A person/entity who receives payments.
export interface Beneficiary {
  id: number;
  fullName: string;
  nationalCode: string;
}

// A person responsible for petty cash.
export interface PettyCashHolder {
  id: number;
  fullName: string;
  nationalCode: string;
  associatedCenterId: string | null; // link to OrganizationalUnit
}

export interface BankAccount {
    id: number;
    bankName: string;
    accountNumber: string;
    iban: string;
    ownerId: number | null; // Can be SystemUser, Beneficiary, or PettyCashHolder ID
    ownerType: 'user' | 'beneficiary' | 'pettyCash' | null;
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
}

export interface RequestType {
    id: number;
    title: string;
    deadline: number | null;
    attachedFileRequired: boolean;
}

export interface Workflow {
    id: number;
    name: string;
    steps: { name: string; responsible: string }[];
    icon: string;
}

export interface CurrencyAmount {
  rial: number;
  usd: number;
  eur: number;
}

export interface Project {
  id: number;
  name: string;
  budget: CurrencyAmount;
  spentAmount: CurrencyAmount;
  orgUnitId: string; // link to OrganizationalUnit
  startDate: string; // ISO 8601 format: "YYYY-MM-DD"
  financialResourceId: number; // link to FinancialResource
}

export interface FinancialResource {
  id: number;
  name: string;
}


export enum RequestStatus {
  InProgress = 'در حال بررسی',
  Pending = 'در انتظار تایید',
  Rejected = 'رد شده',
  Completed = 'تایید نهایی',
}

export interface Request {
  id: string;
  subject: string;
  applicant: string;
  amount: number;
  date: string;
  deadline: string | null;
  status: RequestStatus;
  projectId?: number;
}

export enum TaskStatus {
    Completed = 'تکمیل شده',
    InProgress = 'در حال انجام',
    NotStarted = 'شروع نشده',
    Blocked = 'مسدود شده',
}

export interface Task {
    id: number;
    title: string;
    responsible: string;
    status: TaskStatus;
    progress: number;
    lastUpdate: string;
    deadline: string | null;
}

export enum ContractStatus {
    Active = 'فعال',
    Pending = 'در دست بررسی',
    Archived = 'آرشیو شده',
}

// For the list view
export interface Contract {
    id: number;
    contractNumber: string;
    title: string;
    party: string;
    amount: number | null;
    endDate: string;
    status: ContractStatus;
}

// For the details view
export interface ContractDetails extends Contract {
    manualContractNumber: string;
    employer: string; // کارفرما
    ourRole: 'payer' | 'payee'; // پرداخت کننده یا دریافت کننده
    contractType: string;
    category: string;
    projectType: string;
    relatedCenter: string;
    startDate: string;
    guarantees: Guarantee[];
    payments: Payment[];
    addendums: Addendum[];
    attachments: Attachment[];
}

export interface Payment {
    id: number;
    contractId: number;
    type: string;
    date: string;
    amount: CurrencyAmount;
    description: string;
    referenceNumber: string;
}

export interface Guarantee {
    id: number;
    contractId: number;
    type: string;
    issuer: string; // صادرکننده
    referenceNumber: string;
    amount: CurrencyAmount;
    issueDate: string;
    expiryDate: string;
    relatedCenter: string;
}

export interface Addendum {
    id: number;
    contractId: number;
    type: string;
    date: string;
    number: string;
    amountChange: CurrencyAmount;
    description: string;
}

export interface Attachment {
    id: number;
    contractId: number;
    fileName: string;
    fileType: string;
    uploadDate: string;
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface Notification {
  id: number;
  type: 'request' | 'contract' | 'system';
  title: string;
  description: string;
  timestamp: string; // ISO 8601 format
  isRead: boolean;
  link?: Page; 
}

export enum PayrollStatus {
    Draft = 'پیش‌نویس',
    Paid = 'پرداخت شده',
    Canceled = 'لغو شده',
}

export interface Payroll {
    id: number;
    period: string; // e.g., "تیر 1403"
    employeeCount: number;
    totalAmount: CurrencyAmount;
    status: PayrollStatus;
    paymentDate: string | null; // ISO Date "YYYY-MM-DD"
}

export interface PayrollItem {
    id: number;
    payrollId: number;
    employeeId: number; // links to SystemUser
    baseSalary: number;
    overtime: number;
    bonus: number;
    deductions: number;
    netPay: number;
}

export interface PayrollDetails extends Payroll {
    items: (PayrollItem & { employeeName: string; nationalCode: string })[];
}

// Reports
export interface ProjectFinancialSummary {
  labels: string[]; // project names
  datasets: [
    {
      label: 'بودجه کل';
      data: number[];
      backgroundColor: string;
    },
    {
      label: 'مبلغ هزینه شده';
      data: number[];
      backgroundColor: string;
    }
  ]
}

export interface StatusDistribution {
  labels: string[]; // status names
  datasets: [{
    data: number[];
    backgroundColor: string[];
  }]
}

export interface MonthlyRequestVolume {
    labels: string[]; // month names
    datasets: [{
        label: 'تعداد درخواست‌ها';
        data: number[];
        borderColor: string;
        tension: number;
        fill?: boolean;
    }]
}

export interface Invoice {
  id: number;
  requestId: string;
  invoiceNumber: string;
  beneficiaryId: number;
}

export interface InvoiceItem {
  id: number;
  invoiceId: number;
  description: string;
  quantity: number;
  unitPrice: number;
  costType: string;
}

export interface InvoiceItemExplorerResult {
  id: number; // item id
  description: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  beneficiaryName: string;
  requestingUnitName: string;
  requestDate: string;
  requestNumber: string;
  projectName: string;
}
