

import React, { useState, useEffect, useMemo, useRef } from 'react';
import * as projectService from '../services/projectService';
import { getOrgUnits } from '../services/organizationService';
import { getFinancialResources } from '../services/financialResourceService';
import { Project, OrganizationalUnit, FinancialResource, CurrencyAmount } from '../types';
import { PencilIcon, TrashIcon, PlusCircleIcon, ArrowPathIcon, ChevronUpDownIcon } from '../components/Icons';

type ModalState = 
    | { type: 'EDIT_PROJECT'; project: Partial<Project> }
    | { type: 'INJECT_FUNDS'; 
        project: Project; 
        amount: CurrencyAmount;
        allocationNumber: string;
        allocationDate: string;
        financialResourceId: number | null;
      }
    | { type: 'TRANSFER_FUNDS'; fromProject: Project; toProjectId: number | null; amount: CurrencyAmount }
    | null;


const Projects: React.FC = () => {
    const [projects, setProjects] = useState<Project[]>([]);
    const [orgUnits, setOrgUnits] = useState<OrganizationalUnit[]>([]);
    const [financialResources, setFinancialResources] = useState<FinancialResource[]>([]);
    const [loading, setLoading] = useState(true);
    const [modalState, setModalState] = useState<ModalState>(null);
    const [searchTerm, setSearchTerm] = useState('');
    
    // State for transfer funds modal
    const [transferSearchTerm, setTransferSearchTerm] = useState('');
    const [filteredTransferProjects, setFilteredTransferProjects] = useState<Project[]>([]);
    const [isTransferDropdownOpen, setIsTransferDropdownOpen] = useState(false);
    const transferInputRef = useRef<HTMLDivElement>(null);
    
    // State for inject funds resource modal
    const [resourceSearchTerm, setResourceSearchTerm] = useState('');
    const [isResourceDropdownOpen, setIsResourceDropdownOpen] = useState(false);
    const resourceInputRef = useRef<HTMLDivElement>(null);

    const orgUnitMap = useMemo(() => new Map(orgUnits.map(u => [u.id, u.title])), [orgUnits]);

    const fetchData = async () => {
        setLoading(true);
        try {
            const [projectsData, orgUnitsData, resourcesData] = await Promise.all([
                projectService.getProjects(), 
                getOrgUnits(),
                getFinancialResources()
            ]);
            setProjects(projectsData);
            setOrgUnits(orgUnitsData);
            setFinancialResources(resourcesData);
        } catch (error) {
            console.error("Failed to fetch data:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);
    
     useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (transferInputRef.current && !transferInputRef.current.contains(event.target as Node)) {
                setIsTransferDropdownOpen(false);
            }
             if (resourceInputRef.current && !resourceInputRef.current.contains(event.target as Node)) {
                setIsResourceDropdownOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const filteredProjects = useMemo(() => {
        if (!searchTerm.trim()) return projects;
        const lowercasedFilter = searchTerm.toLowerCase();
        return projects.filter(p =>
            p.name.toLowerCase().includes(lowercasedFilter) ||
            (orgUnitMap.get(p.orgUnitId) || '').toLowerCase().includes(lowercasedFilter)
        );
    }, [projects, searchTerm, orgUnitMap]);

    const handleOpenModal = (type: 'EDIT_PROJECT' | 'INJECT_FUNDS' | 'TRANSFER_FUNDS', project?: Project | null) => {
        const emptyAmount = { rial: 0, usd: 0, eur: 0 };
        const todaySolar = '1403/05/03'; // Dummy solar date for today
        if (type === 'EDIT_PROJECT') {
            const projData = project 
                ? { ...project } 
                : { name: '', orgUnitId: '', startDate: todaySolar, financialResourceId: 0, budget: emptyAmount, spentAmount: emptyAmount };
            setModalState({ type, project: projData });
        } else if (type === 'INJECT_FUNDS' && project) {
            setModalState({ type, project, amount: emptyAmount, allocationNumber: '', allocationDate: todaySolar, financialResourceId: null });
            setResourceSearchTerm('');
        } else if (type === 'TRANSFER_FUNDS' && project) {
            setModalState({ type, fromProject: project, toProjectId: null, amount: emptyAmount });
            setTransferSearchTerm('');
        }
    };

    const handleCloseModal = () => {
        setModalState(null);
    };

    const handleSave = async () => {
        if (!modalState) return;

        try {
            let updatedProjects;
            switch (modalState.type) {
                case 'EDIT_PROJECT':
                    const { project } = modalState;
                    if (!project.name || !project.orgUnitId || !project.financialResourceId) {
                        alert('لطفا فیلدهای ضروری را تکمیل کنید.');
                        return;
                    }
                    if (project.id) {
                        updatedProjects = await projectService.updateProject(project as Project);
                    } else {
                        updatedProjects = await projectService.addProject(project as Omit<Project, 'id'>);
                    }
                    break;
                
                case 'INJECT_FUNDS':
                     if (!modalState.financialResourceId || !modalState.allocationNumber || !modalState.allocationDate) {
                        alert('لطفا تمام فیلدهای تزریق اعتبار را تکمیل کنید.');
                        return;
                    }
                    updatedProjects = await projectService.injectFunds(
                        modalState.project.id, 
                        modalState.amount,
                        modalState.allocationNumber,
                        modalState.allocationDate,
                        modalState.financialResourceId
                    );
                    break;
                
                case 'TRANSFER_FUNDS':
                    if (!modalState.toProjectId) {
                        alert('لطفا پروژه مقصد را انتخاب کنید.');
                        return;
                    }
                    updatedProjects = await projectService.transferFunds(modalState.fromProject.id, modalState.toProjectId, modalState.amount);
                    break;
            }
            setProjects(updatedProjects);
            handleCloseModal();
        } catch (error) {
            console.error("Failed to save:", error);
            alert("خطا در ذخیره سازی.");
        }
    };

    const handleDelete = async (projectId: number, name: string) => {
        if (window.confirm(`آیا از حذف پروژه "${name}" اطمینان دارید؟`)) {
            try {
                setProjects(await projectService.deleteProject(projectId));
            } catch (error) {
                console.error("Failed to delete project:", error);
                alert("خطا در حذف پروژه.");
            }
        }
    };
    
    const handleTransferSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const term = e.target.value;
        setTransferSearchTerm(term);
        if (term.length >= 3 && modalState?.type === 'TRANSFER_FUNDS') {
            const filtered = projects.filter(p => p.id !== modalState.fromProject.id && p.name.toLowerCase().includes(term.toLowerCase()));
            setFilteredTransferProjects(filtered);
            setIsTransferDropdownOpen(true);
        } else {
            setFilteredTransferProjects([]);
            setIsTransferDropdownOpen(false);
        }
    };
    
    const handleSelectTransferProject = (project: Project) => {
        if (modalState?.type === 'TRANSFER_FUNDS') {
            setModalState({ ...modalState, toProjectId: project.id });
            setTransferSearchTerm(project.name);
            setIsTransferDropdownOpen(false);
        }
    };

    const filteredFinancialResources = useMemo(() => {
        if (!resourceSearchTerm) return financialResources;
        return financialResources.filter(r => r.name.toLowerCase().includes(resourceSearchTerm.toLowerCase()));
    }, [resourceSearchTerm, financialResources]);

    const handleResourceSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (modalState?.type === 'INJECT_FUNDS') {
            const term = e.target.value;
            setResourceSearchTerm(term);
            setModalState({ ...modalState, financialResourceId: null });
            setIsResourceDropdownOpen(true);
        }
    };

    const handleSelectResource = (resource: FinancialResource) => {
        if (modalState?.type === 'INJECT_FUNDS') {
            setModalState({ ...modalState, financialResourceId: resource.id });
            setResourceSearchTerm(resource.name);
            setIsResourceDropdownOpen(false);
        }
    };

    if (loading) return <div className="text-center p-10">در حال بارگذاری...</div>;

    const renderCurrencyCell = (amount: CurrencyAmount) => (
        <div className="text-xs">
            <p>
                <span className="font-semibold">{amount.rial.toLocaleString()}</span>
                <span className="text-gray-500"> ریال</span>
            </p>
            <p>
                <span className="font-semibold">{amount.usd.toLocaleString()}</span>
                <span className="text-gray-500"> دلار</span>
            </p>
            <p>
                <span className="font-semibold">{amount.eur.toLocaleString()}</span>
                <span className="text-gray-500"> یورو</span>
            </p>
        </div>
    );
    
    return (
        <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-semibold">مدیریت پروژه‌ها</h2>
                <div className="flex items-center space-x-2">
                    <input type="text" placeholder="جستجو بر اساس نام یا واحد..." className="p-2 border border-gray-300 rounded-md text-sm w-64" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
                    <button onClick={() => handleOpenModal('EDIT_PROJECT')} className="bg-blue-500 text-white px-4 py-2 rounded-md hover:bg-blue-600 transition-colors">افزودن پروژه جدید</button>
                </div>
            </div>
            <div className="overflow-x-auto border rounded-lg">
                <table className="w-full text-sm text-right">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="p-3 font-semibold">نام پروژه</th>
                            <th className="p-3 font-semibold">واحد سازمانی</th>
                            <th className="p-3 font-semibold">بودجه کل</th>
                            <th className="p-3 font-semibold">مبلغ هزینه شده</th>
                            <th className="p-3 font-semibold">مانده</th>
                            <th className="p-3 font-semibold">عملیات</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredProjects.map((project) => {
                            const remaining = {
                                rial: project.budget.rial - project.spentAmount.rial,
                                usd: project.budget.usd - project.spentAmount.usd,
                                eur: project.budget.eur - project.spentAmount.eur,
                            };
                            return (
                                <tr key={project.id} className="border-b hover:bg-gray-50">
                                    <td className="p-3">{project.name}</td>
                                    <td className="p-3">{orgUnitMap.get(project.orgUnitId) || '---'}</td>
                                    <td className="p-3">{renderCurrencyCell(project.budget)}</td>
                                    <td className="p-3">{renderCurrencyCell(project.spentAmount)}</td>
                                    <td className="p-3">{renderCurrencyCell(remaining)}</td>
                                    <td className="p-3">
                                        <div className="flex items-center space-x-1">
                                            <button onClick={() => handleOpenModal('EDIT_PROJECT', project)} className="p-1 text-blue-600 hover:text-blue-800" title="ویرایش"><PencilIcon /></button>
                                            <button onClick={() => handleDelete(project.id, project.name)} className="p-1 text-red-600 hover:text-red-800" title="حذف"><TrashIcon /></button>
                                            <button onClick={() => handleOpenModal('INJECT_FUNDS', project)} className="p-1 text-green-600 hover:text-green-800" title="تزریق اعتبار"><PlusCircleIcon /></button>
                                            <button onClick={() => handleOpenModal('TRANSFER_FUNDS', project)} className="p-1 text-purple-600 hover:text-purple-800" title="انتقال اعتبار"><ArrowPathIcon /></button>
                                        </div>
                                    </td>
                                </tr>
                            );
                        })}
                        {filteredProjects.length === 0 && !loading && (<tr><td colSpan={6} className="text-center p-4 text-gray-500">هیچ پروژه‌ای یافت نشد.</td></tr>)}
                    </tbody>
                </table>
            </div>

            {/* Modals */}
            {modalState && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
                    <div className="bg-white p-8 rounded-lg shadow-xl w-full max-w-lg">
                        {/* Edit/Add Project Modal */}
                        {modalState.type === 'EDIT_PROJECT' && (
                            <>
                                <h3 className="text-xl font-bold mb-6">{modalState.project.id ? 'ویرایش پروژه' : 'افزودن پروژه جدید'}</h3>
                                <form onSubmit={e => { e.preventDefault(); handleSave(); }}>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">نام پروژه</label>
                                            <input type="text" value={modalState.project.name || ''} onChange={e => setModalState({ ...modalState, project: { ...modalState.project, name: e.target.value }})} className="w-full p-2 border border-gray-300 rounded-md" required />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">واحد سازمانی</label>
                                            <select value={modalState.project.orgUnitId || ''} onChange={e => setModalState({ ...modalState, project: { ...modalState.project, orgUnitId: e.target.value }})} className="w-full p-2 border border-gray-300 rounded-md bg-white" required>
                                                <option value="">-- انتخاب واحد --</option>
                                                {orgUnits.map(unit => <option key={unit.id} value={unit.id}>{unit.title}</option>)}
                                            </select>
                                        </div>
                                         <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">تاریخ شروع</label>
                                            <input type="text" value={modalState.project.startDate || ''} onChange={e => setModalState({ ...modalState, project: { ...modalState.project, startDate: e.target.value }})} className="w-full p-2 border border-gray-300 rounded-md" placeholder="YYYY/MM/DD" required />
                                        </div>
                                         <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">منبع مالی</label>
                                            <select value={modalState.project.financialResourceId || ''} onChange={e => setModalState({ ...modalState, project: { ...modalState.project, financialResourceId: Number(e.target.value) }})} className="w-full p-2 border border-gray-300 rounded-md bg-white" required>
                                                <option value="">-- انتخاب منبع --</option>
                                                {financialResources.map(res => <option key={res.id} value={res.id}>{res.name}</option>)}
                                            </select>
                                        </div>
                                        <div className="col-span-2 space-y-2 p-3 border rounded-md">
                                            <label className="block text-sm font-medium text-gray-700 mb-1">بودجه اولیه</label>
                                            <div className="grid grid-cols-3 gap-2 text-center text-xs text-gray-500">
                                                <label>ریال</label>
                                                <label>دلار</label>
                                                <label>یورو</label>
                                            </div>
                                            <div className="grid grid-cols-3 gap-2">
                                                <input type="number" value={modalState.project.budget?.rial || 0} onChange={e => setModalState({ ...modalState, project: { ...modalState.project, budget: {...modalState.project.budget!, rial: Number(e.target.value)} }})} className="w-full p-2 border border-gray-300 rounded-md" />
                                                <input type="number" value={modalState.project.budget?.usd || 0} onChange={e => setModalState({ ...modalState, project: { ...modalState.project, budget: {...modalState.project.budget!, usd: Number(e.target.value)} }})} className="w-full p-2 border border-gray-300 rounded-md" />
                                                <input type="number" value={modalState.project.budget?.eur || 0} onChange={e => setModalState({ ...modalState, project: { ...modalState.project, budget: {...modalState.project.budget!, eur: Number(e.target.value)} }})} className="w-full p-2 border border-gray-300 rounded-md" />
                                            </div>
                                        </div>
                                    </div>
                                    <div className="mt-8 flex justify-end space-x-3">
                                        <button type="button" onClick={handleCloseModal} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300">انصراف</button>
                                        <button type="submit" className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700">ذخیره</button>
                                    </div>
                                </form>
                            </>
                        )}
                        {/* Inject Modal */}
                        {modalState.type === 'INJECT_FUNDS' && (
                             <form onSubmit={e => { e.preventDefault(); handleSave(); }}>
                                <h3 className="text-xl font-bold mb-2">ثبت تزریق اعتبار</h3>
                                <p className="text-sm text-gray-600 mb-6">به پروژه: {modalState.project.name}</p>
                                
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">شماره تخصیص*</label>
                                        <input type="text" value={modalState.allocationNumber} onChange={e => setModalState({ ...modalState, allocationNumber: e.target.value })} className="w-full p-2 border border-gray-300 rounded-md" required />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">تاریخ تخصیص*</label>
                                        <input type="text" value={modalState.allocationDate} onChange={e => setModalState({ ...modalState, allocationDate: e.target.value })} className="w-full p-2 border border-gray-300 rounded-md" placeholder="YYYY/MM/DD" required />
                                    </div>
                                </div>
                                <div className="mb-4">
                                    <label className="block text-sm font-medium text-gray-700 mb-1">منبع تخصیص*</label>
                                    <div className="relative" ref={resourceInputRef}>
                                        <div className="relative">
                                            <input type="text" placeholder="جستجو یا انتخاب منبع..." value={resourceSearchTerm} onChange={handleResourceSearchChange} onFocus={() => setIsResourceDropdownOpen(true)} className="w-full p-2 pr-10 border border-gray-300 rounded-md" autoComplete="off" required />
                                            <button type="button" onClick={() => setIsResourceDropdownOpen(!isResourceDropdownOpen)} className="absolute inset-y-0 right-0 flex items-center px-2 text-gray-500"><ChevronUpDownIcon /></button>
                                        </div>
                                        {isResourceDropdownOpen && (
                                            <ul className="absolute z-10 w-full bg-white border border-gray-300 rounded-md mt-1 max-h-40 overflow-y-auto shadow-lg">
                                                {filteredFinancialResources.length > 0 ? (
                                                    filteredFinancialResources.map(r => <li key={r.id} className="p-2 cursor-pointer hover:bg-gray-100" onClick={() => handleSelectResource(r)}>{r.name}</li>)
                                                ) : <li className="p-2 text-gray-500">منبعی یافت نشد.</li>}
                                            </ul>
                                        )}
                                    </div>
                                </div>
                                
                                <div className="mt-4 space-y-2 p-3 border rounded-md">
                                    <label className="block text-sm font-medium text-gray-700 mb-1">مبالغ</label>
                                    <div className="grid grid-cols-3 gap-2 text-center text-xs text-gray-500">
                                        <label>ریال</label>
                                        <label>دلار</label>
                                        <label>یورو</label>
                                    </div>
                                    <div className="grid grid-cols-3 gap-2">
                                        <input type="number" value={modalState.amount.rial} onChange={e => setModalState({ ...modalState, amount: {...modalState.amount, rial: Number(e.target.value)} })} className="w-full p-2 border border-gray-300 rounded-md" />
                                        <input type="number" value={modalState.amount.usd} onChange={e => setModalState({ ...modalState, amount: {...modalState.amount, usd: Number(e.target.value)} })} className="w-full p-2 border border-gray-300 rounded-md" />
                                        <input type="number" value={modalState.amount.eur} onChange={e => setModalState({ ...modalState, amount: {...modalState.amount, eur: Number(e.target.value)} })} className="w-full p-2 border border-gray-300 rounded-md" />
                                    </div>
                                </div>
                                <div className="mt-8 flex justify-end space-x-3">
                                    <button type="button" onClick={handleCloseModal} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300">انصراف</button>
                                    <button type="submit" className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700">تایید</button>
                                </div>
                             </form>
                        )}
                         {/* Transfer Modal */}
                        {modalState.type === 'TRANSFER_FUNDS' && (
                             <form onSubmit={e => { e.preventDefault(); handleSave(); }}>
                                <h3 className="text-xl font-bold mb-2">انتقال اعتبار</h3>
                                <p className="text-sm text-gray-600 mb-6">از پروژه: {modalState.fromProject.name}</p>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">انتقال به پروژه</label>
                                    <div className="relative" ref={transferInputRef}>
                                            <input type="text" placeholder="جستجو پروژه مقصد..." value={transferSearchTerm} onChange={handleTransferSearchChange} onFocus={() => setIsTransferDropdownOpen(true)} className="w-full p-2 border border-gray-300 rounded-md" autoComplete="off" required />
                                        {isTransferDropdownOpen && filteredTransferProjects.length > 0 && (
                                            <ul className="absolute z-10 w-full bg-white border border-gray-300 rounded-md mt-1 max-h-40 overflow-y-auto shadow-lg">
                                                {filteredTransferProjects.map(p => <li key={p.id} className="p-2 cursor-pointer hover:bg-gray-100" onClick={() => handleSelectTransferProject(p)}>{p.name}</li>)}
                                            </ul>
                                        )}
                                    </div>
                                </div>
                                <div className="mt-4 space-y-2 p-3 border rounded-md">
                                    <label className="block text-sm font-medium text-gray-700 mb-1">مبالغ</label>
                                    <div className="grid grid-cols-3 gap-2 text-center text-xs text-gray-500">
                                        <label>ریال</label>
                                        <label>دلار</label>
                                        <label>یورو</label>
                                    </div>
                                    <div className="grid grid-cols-3 gap-2">
                                        <input type="number" value={modalState.amount.rial} onChange={e => setModalState({ ...modalState, amount: {...modalState.amount, rial: Number(e.target.value)} })} className="w-full p-2 border border-gray-300 rounded-md" />
                                        <input type="number" value={modalState.amount.usd} onChange={e => setModalState({ ...modalState, amount: {...modalState.amount, usd: Number(e.target.value)} })} className="w-full p-2 border border-gray-300 rounded-md" />
                                        <input type="number" value={modalState.amount.eur} onChange={e => setModalState({ ...modalState, amount: {...modalState.amount, eur: Number(e.target.value)} })} className="w-full p-2 border border-gray-300 rounded-md" />
                                    </div>
                                </div>
                                <div className="mt-8 flex justify-end space-x-3">
                                    <button type="button" onClick={handleCloseModal} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300">انصراف</button>
                                    <button type="submit" className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700">تایید</button>
                                </div>
                             </form>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default Projects;