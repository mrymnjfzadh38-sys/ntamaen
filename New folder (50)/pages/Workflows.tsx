import React, { useState, useEffect, useMemo } from 'react';
import { getWorkflows, addWorkflow, updateWorkflow, deleteWorkflow } from '../services/workflowService';
import { getRoles, getSystemUsers } from '../services/identityService';
import { Workflow, Role, SystemUser } from '../types';
import { PencilIcon, TrashIcon, PlusCircleIcon, XCircleIcon } from '../components/Icons';

interface WorkflowsProps {
    category?: 'purchase' | 'petty_cash' | 'contract' | 'payroll';
}

type OwnerType = 'role' | 'person' | 'all_users';

const Workflows: React.FC<WorkflowsProps> = ({ category }) => {
    const [workflows, setWorkflows] = useState<Workflow[]>([]);
    const [roles, setRoles] = useState<Role[]>([]);
    const [systemUsers, setSystemUsers] = useState<SystemUser[]>([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [currentWorkflow, setCurrentWorkflow] = useState<Partial<Workflow> | null>(null);
    const [searchTerm, setSearchTerm] = useState('');

    const userMap = useMemo(() => new Map(systemUsers.map(u => [u.id, u.fullName])), [systemUsers]);

    const fetchData = async () => {
        setLoading(true);
        try {
            const [workflowsData, rolesData, usersData] = await Promise.all([
                getWorkflows(), 
                getRoles(),
                getSystemUsers()
            ]);
            setWorkflows(workflowsData);
            setRoles(rolesData);
            setSystemUsers(usersData);
        } catch (error) {
            console.error("Failed to fetch data:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const filteredWorkflows = useMemo(() => {
        let categoryFiltered = workflows;
        if (category) {
            const keywords: Record<typeof category, string[]> = {
                purchase: ['خرید', 'تامین'],
                petty_cash: ['تنخواه'],
                contract: ['قرارداد'],
                payroll: ['حقوق', 'مزایا'],
            };
            const searchTerms = keywords[category];
            categoryFiltered = workflows.filter(wf => 
                searchTerms.some(term => wf.name.includes(term))
            );
        }
        if (!searchTerm.trim()) return categoryFiltered;
        const lowercasedFilter = searchTerm.toLowerCase();
        return categoryFiltered.filter(wf => wf.name.toLowerCase().includes(lowercasedFilter));
    }, [workflows, searchTerm, category]);

    const handleOpenModal = (workflow: Workflow | null) => {
        const initialWorkflow = workflow 
            ? JSON.parse(JSON.stringify(workflow)) 
            : { name: '', steps: [{ name: '', responsible: roles[0]?.title || '' }], icon: 'W', requirements: [] };
        
        if (!initialWorkflow.requirements) {
            initialWorkflow.requirements = [];
        }
        
        setCurrentWorkflow(initialWorkflow);
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setCurrentWorkflow(null);
    };

    const handleSave = async () => {
        if (!currentWorkflow || !currentWorkflow.name || !currentWorkflow.steps || currentWorkflow.steps.length === 0) {
            alert('لطفا نام گردش کار و حداقل یک مرحله را مشخص کنید.');
            return;
        }
        try {
            let updatedWorkflows;
            if (currentWorkflow.id) {
                updatedWorkflows = await updateWorkflow(currentWorkflow as Workflow);
            } else {
                updatedWorkflows = await addWorkflow(currentWorkflow as Omit<Workflow, 'id'>);
            }
            setWorkflows(updatedWorkflows);
            handleCloseModal();
        } catch (error) {
            console.error("Failed to save workflow:", error);
            alert("خطا در ذخیره سازی گردش کار.");
        }
    };

    const handleDelete = async (workflowId: number) => {
        const wfToDelete = workflows.find(wf => wf.id === workflowId);
        if (wfToDelete && window.confirm(`آیا از حذف گردش کار "${wfToDelete.name}" اطمینان دارید؟`)) {
            try {
                setWorkflows(await deleteWorkflow(workflowId));
            } catch (error) {
                console.error("Failed to delete workflow:", error);
                alert("خطا در حذف گردش کار.");
            }
        }
    };
    
    // --- Requirements handlers ---
    const addRequirement = () => {
        if (!currentWorkflow) return;
        const newRequirements = [...(currentWorkflow.requirements || []), ''];
        setCurrentWorkflow({ ...currentWorkflow, requirements: newRequirements });
    };

    const handleRequirementChange = (index: number, value: string) => {
        if (!currentWorkflow || !currentWorkflow.requirements) return;
        const newRequirements = [...currentWorkflow.requirements];
        newRequirements[index] = value;
        setCurrentWorkflow({ ...currentWorkflow, requirements: newRequirements });
    };

    const removeRequirement = (index: number) => {
        if (!currentWorkflow || !currentWorkflow.requirements) return;
        const newRequirements = currentWorkflow.requirements.filter((_, i) => i !== index);
        setCurrentWorkflow({ ...currentWorkflow, requirements: newRequirements });
    };

    // --- Steps handlers ---
    const handleStepChange = (index: number, field: 'name' | 'responsible', value: string) => {
        if (!currentWorkflow || !currentWorkflow.steps) return;
        const newSteps = [...currentWorkflow.steps];
        newSteps[index] = { ...newSteps[index], [field]: value };
        setCurrentWorkflow({ ...currentWorkflow, steps: newSteps });
    };

    const addStep = () => {
        if (!currentWorkflow || !currentWorkflow.steps) return;
        setCurrentWorkflow({
            ...currentWorkflow,
            steps: [...currentWorkflow.steps, { name: '', responsible: roles[0]?.title || '' }]
        });
    };

    const removeStep = (index: number) => {
        if (!currentWorkflow || !currentWorkflow.steps) return;
        const newSteps = currentWorkflow.steps.filter((_, i) => i !== index);
        setCurrentWorkflow({ ...currentWorkflow, steps: newSteps });
    };

    if (loading) {
        return <div className="text-center p-10">در حال بارگذاری...</div>;
    }

    return (
         <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-semibold">مدیریت گردش‌های کاری</h2>
                 <div className="flex items-center space-x-2">
                     <input type="text" placeholder="جستجو بر اساس نام..." className="p-2 border border-gray-300 rounded-md text-sm w-64" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
                    <button onClick={() => handleOpenModal(null)} className="bg-blue-500 text-white px-4 py-2 rounded-md hover:bg-blue-600 transition-colors">افزودن گردش کار جدید</button>
                </div>
            </div>
            <div className="overflow-x-auto border rounded-lg">
                <table className="w-full text-sm text-right">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="p-3 font-semibold">نام گردش کار</th>
                            <th className="p-3 font-semibold">تعداد مراحل</th>
                            <th className="p-3 font-semibold">مراحل</th>
                            <th className="p-3 font-semibold">عملیات</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredWorkflows.map(workflow => (
                            <tr key={workflow.id} className="border-b hover:bg-gray-50">
                                <td className="p-3 font-medium">{workflow.name}</td>
                                <td className="p-3">{workflow.steps.length}</td>
                                <td className="p-3 text-xs text-gray-600">{workflow.steps.map(s => s.name).join(' ← ')}</td>
                                <td className="p-3">
                                    <div className="flex space-x-2"><button onClick={() => handleOpenModal(workflow)} className="text-blue-600 hover:text-blue-800" title="ویرایش"><PencilIcon /></button><button onClick={() => handleDelete(workflow.id)} className="text-red-600 hover:text-red-800" title="حذف"><TrashIcon /></button></div>
                                </td>
                            </tr>
                        ))}
                        {filteredWorkflows.length === 0 && !loading && (<tr><td colSpan={4} className="text-center p-4 text-gray-500">هیچ نتیجه‌ای یافت نشد.</td></tr>)}
                    </tbody>
                </table>
            </div>

            {isModalOpen && currentWorkflow && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-start pt-10 z-50 overflow-y-auto">
                    <div className="bg-white p-8 rounded-lg shadow-xl w-full max-w-3xl">
                        <h3 className="text-xl font-bold mb-6">{currentWorkflow.id ? 'ویرایش گردش کار' : 'افزودن گردش کار'}</h3>
                        <form onSubmit={(e) => { e.preventDefault(); handleSave(); }}>
                            <div className="space-y-6">
                                <div><label className="block text-sm font-medium text-gray-700 mb-1">نام گردش کار</label><input type="text" value={currentWorkflow.name || ''} onChange={e => setCurrentWorkflow({ ...currentWorkflow, name: e.target.value })} className="w-full p-2 border border-gray-300 rounded-md" required /></div>
                                
                                <div>
                                    <h4 className="text-md font-medium text-gray-800 mb-2 border-b pb-2">الزامات فرآیند</h4>
                                    <div className="space-y-2 max-h-40 overflow-y-auto pr-2">
                                        {(currentWorkflow.requirements || []).map((req, index) => (
                                            <div key={index} className="flex items-center space-x-2 space-x-reverse">
                                                <input type="text" placeholder="نام الزام" value={req} onChange={e => handleRequirementChange(index, e.target.value)} className="w-full p-2 border border-gray-300 rounded-md text-sm" required />
                                                <button type="button" onClick={() => removeRequirement(index)} className="text-red-500 hover:text-red-700"><XCircleIcon /></button>
                                            </div>
                                        ))}
                                    </div>
                                    <button type="button" onClick={addRequirement} className="text-green-600 hover:text-green-800 flex items-center mt-2 text-sm"><PlusCircleIcon className="w-5 h-5 ml-1" /> افزودن الزام</button>
                                </div>
                                
                                <div>
                                    <h4 className="text-md font-medium text-gray-800 mb-2 border-b pb-2">مراحل</h4>
                                    <div className="space-y-4 max-h-64 overflow-y-auto pr-2">
                                    {(currentWorkflow.steps || []).map((step, index) => {
                                        const responsible = step.responsible || '';
                                        let ownerType: OwnerType = 'role';
                                        let ownerValue = responsible;

                                        if (responsible.startsWith('PERSON:')) {
                                            ownerType = 'person';
                                            ownerValue = responsible.split(':')[1];
                                        } else if (responsible === 'ALL_USERS') {
                                            ownerType = 'all_users';
                                            ownerValue = '';
                                        }
                                        
                                        return (
                                            <div key={index} className="grid grid-cols-12 gap-2 items-center">
                                                <span className="text-gray-500 col-span-1 text-center">{index + 1}.</span>
                                                <input type="text" placeholder="نام مرحله" value={step.name} onChange={e => handleStepChange(index, 'name', e.target.value)} className="col-span-4 p-2 border border-gray-300 rounded-md" required />
                                                <select value={ownerType} onChange={e => {
                                                    const newType = e.target.value as OwnerType;
                                                    let newValue = '';
                                                    if(newType === 'role') newValue = roles[0]?.title || '';
                                                    if(newType === 'person') newValue = `PERSON:${systemUsers[0]?.id || ''}`;
                                                    if(newType === 'all_users') newValue = 'ALL_USERS';
                                                    handleStepChange(index, 'responsible', newValue);
                                                }} className="col-span-2 p-2 border border-gray-300 rounded-md bg-white">
                                                    <option value="role">سمت</option>
                                                    <option value="person">شخص</option>
                                                    <option value="all_users">همه کاربران</option>
                                                </select>
                                                <div className="col-span-4">
                                                    {ownerType === 'role' && (
                                                        <select value={ownerValue} onChange={e => handleStepChange(index, 'responsible', e.target.value)} className="w-full p-2 border border-gray-300 rounded-md bg-white" required>
                                                            {roles.map(role => <option key={role.id} value={role.title}>{role.title}</option>)}
                                                        </select>
                                                    )}
                                                    {ownerType === 'person' && (
                                                        <select value={ownerValue} onChange={e => handleStepChange(index, 'responsible', `PERSON:${e.target.value}`)} className="w-full p-2 border border-gray-300 rounded-md bg-white" required>
                                                             <option value="" disabled>یک شخص را انتخاب کنید</option>
                                                            {systemUsers.map(user => <option key={user.id} value={user.id}>{user.fullName}</option>)}
                                                        </select>
                                                    )}
                                                </div>
                                                <div className="col-span-1">
                                                    {currentWorkflow.steps && currentWorkflow.steps.length > 1 && (
                                                        <button type="button" onClick={() => removeStep(index)} className="text-red-500 hover:text-red-700"><XCircleIcon /></button>
                                                    )}
                                                </div>
                                            </div>
                                        )
                                    })}
                                    </div>
                                    <button type="button" onClick={addStep} className="text-green-600 hover:text-green-800 flex items-center mt-3 text-sm"><PlusCircleIcon className="w-5 h-5 ml-1" /> افزودن مرحله</button>
                                </div>
                            </div>
                            <div className="mt-8 flex justify-end space-x-3"><button type="button" onClick={handleCloseModal} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300">انصراف</button><button type="submit" className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700">ذخیره</button></div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Workflows;