

import React, { useState } from 'react';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import Dashboard from './pages/Dashboard';
import OrganizationalStructure from './pages/OrganizationalStructure';
import PersonsManagement from './pages/PersonsManagement';
import RolesManagement from './pages/RolesManagement';
import RequestTypes from './pages/RequestTypes';
import Workflows from './pages/Workflows';
import NewRequestForm from './pages/NewRequestForm';
import Projects from './pages/Projects';
import Contracts from './pages/Contracts';
import Payroll from './pages/Payroll';
import Reports from './pages/Reports';
import Automation from './pages/Automation';
import WorkMeasurement from './pages/WorkMeasurement';
import BankAccounts from './pages/BankAccounts';
import AccessLevels from './pages/AccessLevels';
import FinancialResources from './pages/FinancialResources';
import AiAnalyst from './pages/AiAnalyst';
import InvoiceExplorer from './pages/InvoiceExplorer';
import type { Page } from '../../shared/types';


const pageTitles: Record<Page, string> = {
  DASHBOARD: 'داشبورد کارتابل درخواست‌ها',
  ORG_STRUCTURE: 'ساختار سازمانی',
  PERSONS: 'مدیریت اشخاص',
  ROLES: 'مدیریت نقش‌ها',
  REQUEST_TYPES: 'مدیریت انواع درخواست',
  WORKFLOWS: 'مدیریت گردش‌های کاری',
  NEW_REQUEST: 'ثبت درخواست جدید',
  PROJECTS: 'کنترل پروژه',
  CONTRACTS: 'مدیریت قراردادها',
  PAYROLL: 'مدیریت پرداختی کارکنان',
  REPORTS: 'داشبورد گزارش‌ها',
  INVOICE_EXPLORER: 'کاوشگر اقلام فاکتور',
  AUTOMATION: 'اتوماسیون داخلی',
  WORK_MEASUREMENT: 'کارسنجی',
  BANK_ACCOUNTS: 'مدیریت شماره حساب‌ها',
  ACCESS_LEVELS: 'سطوح دسترسی',
  FINANCIAL_RESOURCES: 'مدیریت منابع مالی',
  AI_ANALYST: 'تحلیلگر هوشمند',
};

export default function App() {
  const [currentPage, setCurrentPage] = useState<Page>('DASHBOARD');

  const renderPage = () => {
    switch (currentPage) {
      case 'DASHBOARD':
        return <Dashboard setCurrentPage={setCurrentPage} />;
      case 'ORG_STRUCTURE':
        return <OrganizationalStructure />;
      case 'PERSONS':
        return <PersonsManagement />;
      case 'ROLES':
        return <RolesManagement />;
      case 'REQUEST_TYPES':
        return <RequestTypes />;
      case 'WORKFLOWS':
        return <Workflows />;
      case 'NEW_REQUEST':
        return <NewRequestForm />;
      case 'PROJECTS':
        return <Projects />;
      case 'CONTRACTS':
        return <Contracts />;
      case 'PAYROLL':
        return <Payroll />;
      case 'REPORTS':
        return <Reports />;
      case 'INVOICE_EXPLORER':
        return <InvoiceExplorer />;
      case 'AUTOMATION':
        return <Automation />;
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
      default:
        return <Dashboard setCurrentPage={setCurrentPage} />;
    }
  };

  return (
    <div className="bg-slate-100 min-h-screen flex text-slate-800">
      <Sidebar currentPage={currentPage} setCurrentPage={setCurrentPage} />
      <main className="flex-1 flex flex-col min-w-0">
        <Header title={pageTitles[currentPage]} setCurrentPage={setCurrentPage} />
        <div className="flex-1 p-4 sm:p-6 lg:p-8 overflow-auto">
          {renderPage()}
        </div>
      </main>
    </div>
  );
}