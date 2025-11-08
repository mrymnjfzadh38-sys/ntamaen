

import React, { useState, useEffect } from 'react';
import type { Page } from '../../../shared/types';
import { 
    ChevronDownIcon, ChevronLeftIcon, HomeIcon, FolderIcon, UsersIcon, CogIcon, 
    ArrowRightOnRectangleIcon, QuestionMarkCircleIcon, ClipboardDocumentListIcon, 
    BriefcaseIcon, UserGroupIcon, ChartBarIcon, PaperAirplaneIcon, ClockIcon,
    BuildingOfficeIcon, ShieldCheckIcon, DocumentTextIcon, ArrowPathIcon, CreditCardIcon, KeyIcon, BanknotesIcon, SparklesIcon,
    MagnifyingGlassIcon
} from './Icons';

interface SidebarProps {
  currentPage: Page;
  setCurrentPage: (page: Page) => void;
}

interface NavItemProps {
  icon: React.ReactNode;
  text: string;
  active: boolean;
  onClick: () => void;
  isSubItem?: boolean;
}

type AccordionName = 'baseInfo' | 'system' | 'reports';

const NavItem: React.FC<NavItemProps> = ({ icon, text, active, onClick, isSubItem = false }) => (
  <li
    className={`flex items-center p-3 my-1 rounded-md cursor-pointer transition-colors group relative ${
      active
        ? 'bg-indigo-600/10 text-indigo-100'
        : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
    } ${isSubItem ? 'pr-8' : ''}`}
    onClick={onClick}
  >
    {active && <div className="absolute right-0 top-0 h-full w-1 bg-indigo-400 rounded-l-md"></div>}
    <div className="group-hover:scale-110 transition-transform duration-200">{icon}</div>
    <span className="mr-4 font-medium">{text}</span>
  </li>
);


const Sidebar: React.FC<SidebarProps> = ({ currentPage, setCurrentPage }) => {
  const [openAccordion, setOpenAccordion] = useState<AccordionName | null>(null);

  useEffect(() => {
    if (['ORG_STRUCTURE', 'PERSONS', 'BANK_ACCOUNTS', 'FINANCIAL_RESOURCES', 'ROLES', 'REQUEST_TYPES', 'WORKFLOWS'].includes(currentPage)) {
      setOpenAccordion('baseInfo');
    } else if (['ACCESS_LEVELS'].includes(currentPage)) {
      setOpenAccordion('system');
    } else if (['REPORTS', 'INVOICE_EXPLORER'].includes(currentPage)) {
      setOpenAccordion('reports');
    } else {
      setOpenAccordion(null); 
    }
  }, [currentPage]);

  const toggleAccordion = (accordion: AccordionName) => {
    setOpenAccordion(prev => (prev === accordion ? null : accordion));
  };


  const SubNavItem: React.FC<Omit<NavItemProps, 'isSubItem'>> = (props) => (
    <NavItem {...props} isSubItem={true} />
  );

  return (
    <aside className="w-64 bg-slate-900 flex-shrink-0 flex flex-col">
      <div className="flex items-center justify-center h-20 border-b border-slate-800">
        <HomeIcon className="w-8 h-8 text-indigo-400" />
        <span className="text-xl font-bold text-slate-200 mr-3">نام سامانه</span>
      </div>
      <nav className="flex-1 px-4 py-4">
        <ul>
          <NavItem
            icon={<HomeIcon className="w-6 h-6"/>}
            text="داشبورد"
            active={currentPage === 'DASHBOARD'}
            onClick={() => setCurrentPage('DASHBOARD')}
          />
          <NavItem
            icon={<ClipboardDocumentListIcon />}
            text="کنترل پروژه"
            active={currentPage === 'PROJECTS'}
            onClick={() => setCurrentPage('PROJECTS')}
          />
           <NavItem
            icon={<BriefcaseIcon />}
            text="قراردادها"
            active={currentPage === 'CONTRACTS'}
            onClick={() => setCurrentPage('CONTRACTS')}
          />
           <NavItem
            icon={<UserGroupIcon />}
            text="پرداختی کارکنان"
            active={currentPage === 'PAYROLL'}
            onClick={() => setCurrentPage('PAYROLL')}
          />

          {/* Reports Accordion */}
          <li className="my-1">
            <div
              className="flex items-center justify-between p-3 rounded-md cursor-pointer hover:bg-slate-800 text-slate-400 hover:text-slate-200"
              onClick={() => toggleAccordion('reports')}
            >
              <div className="flex items-center">
                <ChartBarIcon />
                <span className="mr-4 font-medium">گزارش‌گیری‌ها</span>
              </div>
              <ChevronLeftIcon className={`w-5 h-5 transition-transform ${openAccordion === 'reports' ? '-rotate-90' : ''}`} />
            </div>
            {openAccordion === 'reports' && (
              <ul className="mt-1">
                <SubNavItem
                  icon={<ChartBarIcon className="w-5 h-5" />}
                  text="داشبورد گزارش‌ها"
                  active={currentPage === 'REPORTS'}
                  onClick={() => setCurrentPage('REPORTS')}
                />
                 <SubNavItem
                  icon={<MagnifyingGlassIcon className="w-5 h-5" />}
                  text="کاوشگر فاکتور"
                  active={currentPage === 'INVOICE_EXPLORER'}
                  onClick={() => setCurrentPage('INVOICE_EXPLORER')}
                />
              </ul>
            )}
          </li>

          <NavItem
            icon={<PaperAirplaneIcon />}
            text="اتوماسیون داخلی"
            active={currentPage === 'AUTOMATION'}
            onClick={() => setCurrentPage('AUTOMATION')}
          />
           <NavItem
            icon={<ClockIcon />}
            text="کارسنجی"
            active={currentPage === 'WORK_MEASUREMENT'}
            onClick={() => setCurrentPage('WORK_MEASUREMENT')}
          />
           <NavItem
            icon={<SparklesIcon />}
            text="تحلیلگر هوشمند"
            active={currentPage === 'AI_ANALYST'}
            onClick={() => setCurrentPage('AI_ANALYST')}
          />

          {/* Base Info Accordion */}
          <li className="my-1">
            <div
              className="flex items-center justify-between p-3 rounded-md cursor-pointer hover:bg-slate-800 text-slate-400 hover:text-slate-200"
              onClick={() => toggleAccordion('baseInfo')}
            >
              <div className="flex items-center">
                <FolderIcon />
                <span className="mr-4 font-medium">اطلاعات پایه</span>
              </div>
              <ChevronLeftIcon className={`w-5 h-5 transition-transform ${openAccordion === 'baseInfo' ? '-rotate-90' : ''}`} />
            </div>
            {openAccordion === 'baseInfo' && (
              <ul className="mt-1">
                <SubNavItem
                  icon={<BuildingOfficeIcon className="w-5 h-5" />}
                  text="ساختار سازمانی"
                  active={currentPage === 'ORG_STRUCTURE'}
                  onClick={() => setCurrentPage('ORG_STRUCTURE')}
                />
                 <SubNavItem
                  icon={<UsersIcon className="w-5 h-5" />}
                  text="مدیریت اشخاص"
                  active={currentPage === 'PERSONS'}
                  onClick={() => setCurrentPage('PERSONS')}
                />
                 <SubNavItem
                  icon={<CreditCardIcon className="w-5 h-5" />}
                  text="ثبت شماره حساب"
                  active={currentPage === 'BANK_ACCOUNTS'}
                  onClick={() => setCurrentPage('BANK_ACCOUNTS')}
                />
                 <SubNavItem
                  icon={<BanknotesIcon className="w-5 h-5" />}
                  text="منابع مالی"
                  active={currentPage === 'FINANCIAL_RESOURCES'}
                  onClick={() => setCurrentPage('FINANCIAL_RESOURCES')}
                />
                 <SubNavItem
                  icon={<ShieldCheckIcon className="w-5 h-5" />}
                  text="نقش‌ها"
                  active={currentPage === 'ROLES'}
                  onClick={() => setCurrentPage('ROLES')}
                />
                 <SubNavItem
                  icon={<DocumentTextIcon className="w-5 h-5" />}
                  text="انواع درخواست"
                  active={currentPage === 'REQUEST_TYPES'}
                  onClick={() => setCurrentPage('REQUEST_TYPES')}
                />
                 <SubNavItem
                  icon={<ArrowPathIcon className="w-5 h-5" />}
                  text="گردش‌های کاری"
                  active={currentPage === 'WORKFLOWS'}
                  onClick={() => setCurrentPage('WORKFLOWS')}
                />
              </ul>
            )}
          </li>
          
           {/* System Accordion */}
           <li className="my-1">
            <div
              className="flex items-center justify-between p-3 rounded-md cursor-pointer hover:bg-slate-800 text-slate-400 hover:text-slate-200"
              onClick={() => toggleAccordion('system')}
            >
              <div className="flex items-center">
                <CogIcon />
                <span className="mr-4 font-medium">مدیریت سیستم</span>
              </div>
              <ChevronLeftIcon className={`w-5 h-5 transition-transform ${openAccordion === 'system' ? '-rotate-90' : ''}`} />
            </div>
            {openAccordion === 'system' && (
              <ul className="mt-1">
                 <SubNavItem
                  icon={<KeyIcon className="w-5 h-5" />}
                  text="دسترسی‌ها"
                  active={currentPage === 'ACCESS_LEVELS'}
                  onClick={() => setCurrentPage('ACCESS_LEVELS')}
                />
              </ul>
            )}
          </li>
        </ul>
      </nav>
      <div className="mt-auto p-4 border-t border-slate-800">
        <ul>
           <NavItem icon={<QuestionMarkCircleIcon />} text="راهنما" active={false} onClick={() => {}} />
           <NavItem icon={<ArrowRightOnRectangleIcon />} text="خروج" active={false} onClick={() => {}} />
        </ul>
      </div>
    </aside>
  );
};

export default Sidebar;