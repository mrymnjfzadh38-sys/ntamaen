import React, { useState, Suspense } from 'react';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import LoginPage from './pages/LoginPage';
import { login } from './services/authService';
import type { Page, RequestDetails, SystemUser, ComposeLetterPayload } from './types';

// Lazy load all pages except LoginPage which is needed for initial render
const Dashboard = React.lazy(() => import('./pages/Dashboard'));
const OrganizationalStructure = React.lazy(() => import('./pages/OrganizationalStructure'));
const PersonsManagement = React.lazy(() => import('./pages/PersonsManagement'));
const RolesManagement = React.lazy(() => import('./pages/RolesManagement'));
const Workflows = React.lazy(() => import('./pages/Workflows'));
const NewRequestForm = React.lazy(() => import('./pages/NewRequestForm'));
const Projects = React.lazy(() => import('./pages/Projects'));
const Contracts = React.lazy(() => import('./pages/Contracts'));
const Payroll = React.lazy(() => import('./pages/Payroll'));
const Reports = React.lazy(() => import('./pages/Reports'));
const Automation = React.lazy(() => import('./pages/Automation'));
const LetterTemplates = React.lazy(() => import('./pages/LetterTemplates'));
const WorkMeasurement = React.lazy(() => import('./pages/WorkMeasurement'));
const BankAccounts = React.lazy(() => import('./pages/BankAccounts'));
const AccessLevels = React.lazy(() => import('./pages/AccessLevels'));
const FinancialResources = React.lazy(() => import('./pages/FinancialResources'));
const AiAnalyst = React.lazy(() => import('./pages/AiAnalyst'));
const UserDefinition = React.lazy(() => import('./pages/UserDefinition'));
const Users = React.lazy(() => import('./pages/Users'));
const PettyCashManagement = React.lazy(() => import('./pages/PettyCashManagement'));
const RequestTypes = React.lazy(() => import('./pages/RequestTypes'));
const AdvancedSearchReports = React.lazy(() => import('./pages/AdvancedSearchReports'));


const pageTitles: Record<Page, string> = {
  DASHBOARD: 'داشبورد کارتابل درخواست‌ها',
  ORG_STRUCTURE: 'ساختار سازمانی',
  PERSONS: 'مدیریت اشخاص',
  ROLES: 'مدیریت نقش‌ها',
  WORKFLOWS: 'مدیریت گردش‌های کاری',
  NEW_REQUEST: 'ثبت درخواست جدید',
  PROJECTS: 'کنترل پروژه',
  CONTRACTS: 'مدیریت قراردادها',
  PAYROLL: 'مدیریت پرداختی کارکنان',
  REPORTS: 'داشبورد گزارش‌ها',
  INVOICE_EXPLORER: 'کاوشگر اقلام فاکتور', // This is being removed but kept here for now
  AUTOMATION: 'اتوماسیون داخلی - کارتابل',
  AUTOMATION_TEMPLATES: 'اتوماسیون داخلی - مدیریت قالب نامه‌ها',
  WORK_MEASUREMENT: 'کارسنجی',
  BANK_ACCOUNTS: 'مدیریت شماره حساب‌ها',
  ACCESS_LEVELS: 'سطوح دسترسی',
  FINANCIAL_RESOURCES: 'مدیریت منابع مالی',
  AI_ANALYST: 'تحلیلگر هوشمند',
  WORKFLOWS_PURCHASE: 'گردش کار: فرایندهای تامین و خرید',
  WORKFLOWS_PETTY_CASH: 'گردش کار: فرایندهای تنخواه',
  WORKFLOWS_CONTRACT: 'گردش کار: فرایندهای قرارداد',
  WORKFLOWS_PAYROLL: 'گردش کار: فرایندهای حقوق و مزایا',
  USER_DEFINITION: 'تعریف کاربر جدید',
  USERS: 'مدیریت کاربران',
  PETTY_CASH_MANAGEMENT: 'مدیریت تنخواه بگیران',
  REQUEST_TYPES: 'مدیریت انواع درخواست',
  ADVANCED_SEARCH_REPORTS: 'گزارش‌ها و جستجوی پیشرفته',
};

export default function App() {
  const [currentPage, setCurrentPage] = useState<Page>('DASHBOARD');
  const [editingRequest, setEditingRequest] = useState<RequestDetails | null>(null);
  const [currentUser, setCurrentUser] = useState<SystemUser | null>(null);
  const [composeLetterPayload, setComposeLetterPayload] = useState<ComposeLetterPayload | null>(null);


  const handleEditRequest = (request: RequestDetails) => {
    setEditingRequest(request);
    setCurrentPage('NEW_REQUEST');
  };

  const handleFormClose = () => {
    setEditingRequest(null);
    setCurrentPage('DASHBOARD');
  };

  const handleLogin = async (username: string, password: string): Promise<string | null> => {
    try {
      const user = await login(username, password);
      setCurrentUser(user);
      return null;
    } catch (error: any) {
      return error.message || 'خطای ناشناخته در ورود.';
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setCurrentPage('DASHBOARD'); // Reset to default page on logout
  };

  const handleSendToAutomation = (payload: ComposeLetterPayload) => {
    setComposeLetterPayload(payload);
    setCurrentPage('AUTOMATION');
  };


  const renderPage = () => {
    switch (currentPage) {
      case 'DASHBOARD':
        return <Dashboard setCurrentPage={setCurrentPage} onEditRequest={handleEditRequest} currentUser={currentUser!} onSendToAutomation={handleSendToAutomation} />;
      case 'ORG_STRUCTURE':
        return <OrganizationalStructure />;
      case 'PERSONS':
        return <PersonsManagement />;
      case 'ROLES':
        return <RolesManagement />;
      case 'WORKFLOWS':
        return <Workflows />;
      case 'NEW_REQUEST':
        return <NewRequestForm setCurrentPage={handleFormClose} requestToEdit={editingRequest} currentUser={currentUser!} />;
      case 'PROJECTS':
        return <Projects />;
      case 'CONTRACTS':
        return <Contracts />;
      case 'PAYROLL':
        return <Payroll />;
      case 'REPORTS':
        return <Reports />;
      case 'AUTOMATION':
        return <Automation setCurrentPage={setCurrentPage} initialPayload={composeLetterPayload} onPayloadConsumed={() => setComposeLetterPayload(null)} />;
      case 'AUTOMATION_TEMPLATES':
        return <LetterTemplates />;
      case 'WORK_MEASUREMENT':
        return <WorkMeasurement />;
      case 'BANK_ACCOUNTS':
        return <BankAccounts />;
      case 'ACCESS_LEVELS':
        return <AccessLevels />;
       case 'FINANCIAL_RESOURCES':
        return <FinancialResources />;
      case 'AI_ANALYST':
        return <AiAnalyst />;
      case 'WORKFLOWS_PURCHASE':
        return <Workflows category="purchase" />;
      case 'WORKFLOWS_PETTY_CASH':
        return <Workflows category="petty_cash" />;
      case 'WORKFLOWS_CONTRACT':
        return <Workflows category="contract" />;
      case 'WORKFLOWS_PAYROLL':
        return <Workflows category="payroll" />;
      case 'USER_DEFINITION':
        return <UserDefinition setCurrentPage={setCurrentPage} />;
      case 'USERS':
        return <Users />;
      case 'PETTY_CASH_MANAGEMENT':
        return <PettyCashManagement currentUser={currentUser!} />;
      case 'REQUEST_TYPES':
        return <RequestTypes />;
      case 'ADVANCED_SEARCH_REPORTS':
        return <AdvancedSearchReports />;
      default:
        return <Dashboard setCurrentPage={setCurrentPage} onEditRequest={handleEditRequest} currentUser={currentUser!} onSendToAutomation={handleSendToAutomation}/>;
    }
  };

  if (!currentUser) {
    return <LoginPage onLogin={handleLogin} />;
  }

  return (
    <div className="bg-slate-100 min-h-screen flex text-slate-800">
      <Sidebar currentPage={currentPage} setCurrentPage={setCurrentPage} onLogout={handleLogout} />
      <main className="flex-1 flex flex-col min-w-0">
        <Header title={pageTitles[currentPage]} setCurrentPage={setCurrentPage} currentUser={currentUser} onLogout={handleLogout} />
        <div className="flex-1 p-4 sm:p-6 lg:p-8 overflow-auto">
          <Suspense fallback={
            <div className="flex items-center justify-center h-full">
              <div className="text-center">
                <div className="w-16 h-16 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                <p className="text-slate-600">در حال بارگذاری...</p>
              </div>
            </div>
          }>
            {renderPage()}
          </Suspense>
        </div>
      </main>
    </div>
  );
}
