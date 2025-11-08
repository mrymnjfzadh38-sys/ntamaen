
import React, { useState, useEffect, useMemo } from 'react';
import * as financialResourceService from '../services/financialResourceService';
import { FinancialResource } from '../types';
import { PencilIcon, TrashIcon } from '../components/Icons';

const FinancialResources: React.FC = () => {
    const [resources, setResources] = useState<FinancialResource[]>([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [currentResource, setCurrentResource] = useState<Partial<FinancialResource> | null>(null);
    const [searchTerm, setSearchTerm] = useState('');

    const fetchData = async () => {
        setLoading(true);
        try {
            const data = await financialResourceService.getFinancialResources();
            setResources(data);
        } catch (error) {
            console.error("Failed to fetch financial resources:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const filteredResources = useMemo(() => {
        if (!searchTerm.trim()) return resources;
        const lowercasedFilter = searchTerm.toLowerCase();
        return resources.filter(res => res.name.toLowerCase().includes(lowercasedFilter));
    }, [resources, searchTerm]);

    const handleOpenModal = (resource: FinancialResource | null) => {
        setCurrentResource(resource ? { ...resource } : { name: '' });
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setCurrentResource(null);
    };

    const handleSave = async () => {
        if (!currentResource || !currentResource.name) {
            alert('لطفا نام منبع مالی را وارد کنید.');
            return;
        }

        try {
            let updatedResources;
            if (currentResource.id) {
                updatedResources = await financialResourceService.updateFinancialResource(currentResource as FinancialResource);
            } else {
                updatedResources = await financialResourceService.addFinancialResource(currentResource as Omit<FinancialResource, 'id'>);
            }
            setResources(updatedResources);
            handleCloseModal();
        } catch (error) {
            console.error("Failed to save resource:", error);
            alert("خطا در ذخیره سازی منبع مالی.");
        }
    };

    const handleDelete = async (resourceId: number, name: string) => {
        if (window.confirm(`آیا از حذف منبع مالی "${name}" اطمینان دارید؟`)) {
            try {
                const updatedResources = await financialResourceService.deleteFinancialResource(resourceId);
                setResources(updatedResources);
            } catch (error) {
                console.error("Failed to delete resource:", error);
                alert("خطا در حذف منبع مالی.");
            }
        }
    };

    if (loading) {
        return <div className="text-center p-10">در حال بارگذاری...</div>;
    }

    return (
        <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-semibold">مدیریت منابع مالی</h2>
                <div className="flex items-center space-x-2">
                    <input
                        type="text"
                        placeholder="جستجو بر اساس نام..."
                        className="p-2 border border-gray-300 rounded-md text-sm w-64"
                        value={searchTerm}
                        onChange={e => setSearchTerm(e.target.value)}
                    />
                    <button onClick={() => handleOpenModal(null)} className="bg-blue-500 text-white px-4 py-2 rounded-md hover:bg-blue-600 transition-colors">
                        افزودن منبع جدید
                    </button>
                </div>
            </div>
            <div className="overflow-x-auto border rounded-lg">
                <table className="w-full text-sm text-right">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="p-3 font-semibold">نام منبع مالی</th>
                            <th className="p-3 font-semibold">عملیات</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredResources.map((resource) => (
                            <tr key={resource.id} className="border-b hover:bg-gray-50">
                                <td className="p-3">{resource.name}</td>
                                <td className="p-3">
                                    <div className="flex space-x-2">
                                        <button onClick={() => handleOpenModal(resource)} className="text-blue-600 hover:text-blue-800" title="ویرایش"><PencilIcon /></button>
                                        <button onClick={() => handleDelete(resource.id, resource.name)} className="text-red-600 hover:text-red-800" title="حذف"><TrashIcon /></button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                        {filteredResources.length === 0 && !loading && (
                            <tr><td colSpan={2} className="text-center p-4 text-gray-500">هیچ منبعی یافت نشد.</td></tr>
                        )}
                    </tbody>
                </table>
            </div>

            {isModalOpen && currentResource && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
                    <div className="bg-white p-8 rounded-lg shadow-xl w-full max-w-md">
                        <h3 className="text-xl font-bold mb-6">{currentResource.id ? 'ویرایش منبع مالی' : 'افزودن منبع مالی'}</h3>
                        <form onSubmit={(e) => { e.preventDefault(); handleSave(); }}>
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">نام منبع</label>
                                    <input type="text" value={currentResource.name || ''} onChange={e => setCurrentResource({ ...currentResource, name: e.target.value })} className="w-full p-2 border border-gray-300 rounded-md" required />
                                </div>
                            </div>
                            <div className="mt-8 flex justify-end space-x-3">
                                <button type="button" onClick={handleCloseModal} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300">انصراف</button>
                                <button type="submit" className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700">ذخیره</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default FinancialResources;