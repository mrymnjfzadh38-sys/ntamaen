import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
    getProjects,
    addProject,
    updateProject,
    deleteProject,
    injectFunds,
    transferFunds,
} from '../services/projectService';
import { getOrgUnits } from '../services/organizationService';
import { getFinancialResources } from '../services/financialResourceService';
import type { Project, OrganizationalUnit, FinancialResource, CurrencyAmount } from '@shared/types';
import { PlusIcon, PencilIcon, TrashIcon, ChevronUpDownIcon, BanknotesIcon } from '../components/Icons';

type SortConfig = { key: keyof Project; direction: 'ascending' | 'descending' };

const currencyFormatter = new Intl.NumberFormat('fa-IR');

const BudgetProgressBar: React.FC<{ spent: number; budget: number }> = ({ spent, budget }) => {
    if (budget === 0) {
        return <div className="w-full bg-gray-200 rounded-full h-2.5"><div className="bg-gray-400 h-2.5 rounded-full" style={{ width: `100%` }}></div></div>;
    }
    const percentage = Math.min((spent / budget) * 100, 100);
    const isOverBudget = spent > budget;
    const barColor = isOverBudget ? 'bg-red-600' : percentage > 85 ? 'bg-yellow-500' : 'bg-green-600';

    return (
        <div className="w-full bg-gray-200 rounded-full h-2.5 relative group">
            <div className={`${barColor} h-2.5 rounded-full`} style={{ width: `${isOverBudget ? 100 : percentage}%` }}></div>
            <div className="absolute -top-8 left-1/2 -translate-x-1/2 hidden group-hover:block bg-gray-800 text-white text-xs rounded py-1 px-2 pointer-events-none">
                {isOverBudget 
                    ? `کسری بودجه: ${currencyFormatter.format(spent - budget)}`
                    : `${Math.round(percentage)}% مصرف شده`
                }
                <div className="absolute top-full left-1/2 -translate-x-1/2 w-2 h-2 bg-gray-800 transform rotate-45 -mt-1"></div>
            </div>
        </div>
    );
};


const Projects: React.FC = () => {
    const [projects, setProjects] = useState<Project[]>([]);
    const [orgUnits, setOrgUnits] = useState<OrganizationalUnit[]>([]);
    const [financialResources, setFinancialResources] = useState<FinancialResource[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingProject, setEditingProject] = useState<Project | null>(null);
    const [isFundsModalOpen, setIsFundsModalOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [sortConfig, setSortConfig] = useState<SortConfig | null>(null);

    const orgUnitMap = useMemo(() => new Map(orgUnits.map(unit => [unit.id, unit.title])), [orgUnits]);

    const fetchData = async () => {
        setLoading(true);
        setError(null);
        try {
            const [projectsData, orgUnitsData, finResData] = await Promise.all([
                getProjects(),
                getOrgUnits(),
                getFinancialResources(),
            ]);
            setProjects(projectsData);
            setOrgUnits(orgUnitsData);
            setFinancialResources(finResData);
        } catch (err: any) {
            setError(err.message || 'خطا در دریافت اطلاعات پروژه‌ها.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const filteredProjects = useMemo(() => {
        let searchableProjects = [...projects];
        if (searchTerm) {
            searchableProjects = searchableProjects.filter(p =>
                p.name.toLowerCase().includes(searchTerm.toLowerCase())
            );
        }
        return searchableProjects;
    }, [projects, searchTerm]);
    
    const sortedProjects = useMemo(() => {
        let sortableProjects = [...filteredProjects];
        if (sortConfig !== null) {
            sortableProjects.sort((a, b) => {
                const aValue = a[sortConfig.key];
                const bValue = b[sortConfig.key];

                if (typeof aValue === 'string' && typeof bValue === 'string') {
                    if (aValue < bValue) return sortConfig.direction === 'ascending' ? -1 : 1;
                    if (aValue > bValue) return sortConfig.direction === 'ascending' ? 1 : -1;
                } else if (typeof aValue === 'object' && typeof bValue === 'object' && aValue !== null && bValue !== null && 'rial' in aValue && 'rial' in bValue) {
                     if ((aValue as CurrencyAmount).rial < (bValue as CurrencyAmount).rial) return sortConfig.direction === 'ascending' ? -1 : 1;
                     if ((aValue as CurrencyAmount).rial > (bValue as CurrencyAmount).rial) return sortConfig.direction === 'ascending' ? 1 : -1;
                }
                return 0;
            });
        }
        return sortableProjects;
    }, [filteredProjects, sortConfig]);

    const requestSort = (key: keyof Project) => {
        let direction: 'ascending' | 'descending' = 'ascending';
        if (sortConfig && sortConfig.key === key && sortConfig.direction === 'ascending') {
            direction = 'descending';
        }
        setSortConfig({ key, direction });
    };

    const handleOpenModal = (project: Project | null) => {
        setEditingProject(project);
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setEditingProject(null);
    };
    
     const handleDelete = async (projectId: number) => {
        if (window.confirm('آیا از حذف این پروژه اطمینان دارید؟')) {
            try {
                await deleteProject(projectId);
                fetchData();
            } catch (err: any) {
                alert(err.message || 'خطا در حذف پروژه.');
            }
        }
    };

    if (loading && projects.length === 0) {
        return <div className="text-center p-10">در حال بارگذاری پروژه‌ها...</div>;
    }

    if (error) {
        return <div className="text-center p-10 text-red-500">{error}</div>;
    }

    return (
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
            <div className="flex justify-between items-center mb-5">
                <h2 className="text-lg font-bold text-slate-800">مدیریت پروژه‌ها</h2>
                <div className="flex items-center space-x-2 space-x-reverse">
                    <input
                        type="text"
                        placeholder="جستجوی پروژه..."
                        value={searchTerm}
                        onChange={e => setSearchTerm(e.target.value)}
                        className="p-2 border border-gray-300 rounded-md text-sm w-64"
                    />
                    <button onClick={() => setIsFundsModalOpen(true)} className="bg-yellow-500 text-white px-4 py-2 rounded-lg hover:bg-yellow-600 transition-colors flex items-center font-semibold text-sm">
                        <BanknotesIcon className="w-5 h-5 ml-2" />
                        مدیریت اعتبار
                    </button>
                    <button onClick={() => handleOpenModal(null)} className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors flex items-center font-semibold text-sm">
                        <PlusIcon className="w-5 h-5 ml-2" />
                        پروژه جدید
                    </button>
                </div>
            </div>
            <div className="overflow-x-auto">
                <table className="w-full text-sm text-right">
                    <thead className="bg-slate-50 text-xs text-slate-500 uppercase tracking-wider">
                        <tr>
                            <th className="p-3 font-semibold cursor-pointer" onClick={() => requestSort('name')}>نام پروژه <ChevronUpDownIcon className="inline w-4 h-4" /></th>
                            <th className="p-3 font-semibold">واحد سازمانی</th>
                            <th className="p-3 font-semibold cursor-pointer" onClick={() => requestSort('startDate')}>تاریخ شروع <ChevronUpDownIcon className="inline w-4 h-4" /></th>
                            <th className="p-3 font-semibold cursor-pointer" onClick={() => requestSort('budget')}>بودجه (ریال) <ChevronUpDownIcon className="inline w-4 h-4" /></th>
                            <th className="p-3 font-semibold cursor-pointer" onClick={() => requestSort('spentAmount')}>هزینه شده (ریال) <ChevronUpDownIcon className="inline w-4 h-4" /></th>
                            <th className="p-3 font-semibold">باقیمانده (ریال)</th>
                            <th className="p-3 font-semibold w-48">وضعیت بودجه</th>
                            <th className="p-3 font-semibold">عملیات</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                        {sortedProjects.map(p => (
                            <tr key={p.id} className="hover:bg-slate-50">
                                <td className="p-4 font-medium">{p.name}</td>
                                <td className="p-4">{orgUnitMap.get(p.orgUnitId) || '---'}</td>
                                <td className="p-4">{p.startDate}</td>
                                <td className="p-4">{currencyFormatter.format(p.budget.rial)}</td>
                                <td className="p-4">{currencyFormatter.format(p.spentAmount.rial)}</td>
                                <td className={`p-4 font-bold ${(p.budget.rial - p.spentAmount.rial) < 0 ? 'text-red-600' : 'text-green-600'}`}>{currencyFormatter.format(p.budget.rial - p.spentAmount.rial)}</td>
                                <td className="p-4"><BudgetProgressBar spent={p.spentAmount.rial} budget={p.budget.rial} /></td>
                                <td className="p-4 flex space-x-2 space-x-reverse">
                                    <button onClick={() => handleOpenModal(p)} className="p-1 text-yellow-600 hover:text-yellow-800"><PencilIcon /></button>
                                    <button onClick={() => handleDelete(p.id)} className="p-1 text-red-600 hover:text-red-800"><TrashIcon /></button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {isModalOpen && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
                    {/* ProjectFormModal content will be rendered here */}
                </div>
            )}
            
            {isFundsModalOpen && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
                    {/* FundManagementModal content will be rendered here */}
                </div>
            )}
        </div>
    );
};

export default Projects;
