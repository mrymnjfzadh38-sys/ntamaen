
import React, { useState, useEffect, useMemo } from 'react';
import { getRequestTypes, addRequestType, updateRequestType, deleteRequestType } from '../services/workflowService';
import { RequestType } from '../types';
import { PencilIcon, TrashIcon, DocumentDuplicateIcon } from '../components/Icons';

const RequestTypes: React.FC = () => {
    const [requestTypes, setRequestTypes] = useState<RequestType[]>([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [currentType, setCurrentType] = useState<Partial<RequestType> | null>(null);
    const [searchTerm, setSearchTerm] = useState('');

    const fetchData = async () => {
        setLoading(true);
        try {
            const data = await getRequestTypes();
            setRequestTypes(data);
        } catch (error) {
            console.error("Failed to fetch request types:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);
    
    const filteredTypes = useMemo(() => {
        if (!searchTerm.trim()) return requestTypes;
        const lowercasedFilter = searchTerm.toLowerCase();
        return requestTypes.filter(type => type.title.toLowerCase().includes(lowercasedFilter));
    }, [requestTypes, searchTerm]);

    const handleOpenModal = (type: RequestType | null) => {
        setCurrentType(type ? { ...type } : { title: '', deadline: null, attachedFileRequired: false });
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setCurrentType(null);
    };

    const handleSave = async () => {
        if (!currentType || !currentType.title) {
            alert('لطفا عنوان درخواست را وارد کنید.');
            return;
        }

        try {
            let updatedTypes;
            if (currentType.id) {
                updatedTypes = await updateRequestType(currentType as RequestType);
            } else {
                updatedTypes = await addRequestType(currentType as Omit<RequestType, 'id'>);
            }
            setRequestTypes(updatedTypes);
            handleCloseModal();
        } catch (error) {
            console.error("Failed to save request type:", error);
            alert("خطا در ذخیره سازی نوع درخواست.");
        }
    };

    const handleDelete = async (typeId: number) => {
        const typeToDelete = requestTypes.find(t => t.id === typeId);
        if (typeToDelete && window.confirm(`آیا از حذف نوع درخواست "${typeToDelete.title}" اطمینان دارید؟`)) {
            try {
                const updatedTypes = await deleteRequestType(typeId);
                setRequestTypes(updatedTypes);
            } catch (error) {
                console.error("Failed to delete request type:", error);
                alert("خطا در حذف نوع درخواست.");
            }
        }
    };

    if (loading) {
        return <div className="text-center p-10">در حال بارگذاری...</div>;
    }

    return (
        <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-semibold">مدیریت انواع درخواست</h2>
                <div className="flex items-center space-x-2">
                     <input
                        type="text"
                        placeholder="جستجو بر اساس عنوان..."
                        className="p-2 border border-gray-300 rounded-md text-sm w-64"
                        value={searchTerm}
                        onChange={e => setSearchTerm(e.target.value)}
                     />
                    <button onClick={() => handleOpenModal(null)} className="bg-blue-500 text-white px-4 py-2 rounded-md hover:bg-blue-600 transition-colors">
                        افزودن نوع جدید
                    </button>
                </div>
            </div>
            <div className="overflow-x-auto border rounded-lg">
                <table className="w-full text-sm text-right">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="p-3 font-semibold">عنوان درخواست</th>
                            <th className="p-3 font-semibold">مهلت انجام</th>
                            <th className="p-3 font-semibold">پیوست فایل الزامی</th>
                            <th className="p-3 font-semibold">کلید سیستمی</th>
                            <th className="p-3 font-semibold">عملیات</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredTypes.map((type) => (
                            <tr key={type.id} className="border-b hover:bg-gray-50">
                                <td className="p-3">{type.title}</td>
                                <td className="p-3">{type.deadline ? `${type.deadline} روز` : '---'}</td>
                                <td className="p-3">
                                    <span className={`px-2 py-1 text-xs rounded-full ${type.attachedFileRequired ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
                                        {type.attachedFileRequired ? 'بله' : 'خیر'}
                                    </span>
                                </td>
                                <td className="p-3 text-left" dir="ltr">
                                    <div className="flex items-center justify-end">
                                        <span className="text-gray-500 font-mono text-xs">RequestType_{type.id}</span>
                                        <button onClick={() => navigator.clipboard.writeText(`RequestType_${type.id}`)} className="ml-2 text-gray-400 hover:text-gray-600" title="کپی"><DocumentDuplicateIcon className="w-4 h-4" /></button>
                                    </div>
                                </td>
                                <td className="p-3">
                                     <div className="flex space-x-2">
                                        <button onClick={() => handleOpenModal(type)} className="text-blue-600 hover:text-blue-800" title="ویرایش"><PencilIcon /></button>
                                        <button onClick={() => handleDelete(type.id)} className="text-red-600 hover:text-red-800" title="حذف"><TrashIcon /></button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                         {filteredTypes.length === 0 && !loading && (
                            <tr>
                                <td colSpan={5} className="text-center p-4 text-gray-500">
                                    هیچ نتیجه‌ای یافت نشد.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {isModalOpen && currentType && (
                 <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
                    <div className="bg-white p-8 rounded-lg shadow-xl w-full max-w-md">
                        <h3 className="text-xl font-bold mb-6">{currentType.id ? 'ویرایش نوع درخواست' : 'افزودن نوع درخواست'}</h3>
                        <form onSubmit={(e) => { e.preventDefault(); handleSave(); }}>
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">عنوان درخواست</label>
                                    <input type="text" value={currentType.title || ''} onChange={e => setCurrentType({ ...currentType, title: e.target.value })} className="w-full p-2 border border-gray-300 rounded-md" required />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">مهلت انجام (به روز) - خالی بگذارید اگر مهلت ندارد</label>
                                    <input type="number" value={currentType.deadline || ''} onChange={e => setCurrentType({ ...currentType, deadline: e.target.value ? parseInt(e.target.value, 10) : null })} className="w-full p-2 border border-gray-300 rounded-md" />
                                </div>
                                 <div className="flex items-center">
                                    <input
                                        id="attachedFileRequired"
                                        type="checkbox"
                                        checked={currentType.attachedFileRequired || false}
                                        onChange={e => setCurrentType({ ...currentType, attachedFileRequired: e.target.checked })}
                                        className="h-4 w-4 text-purple-600 border-gray-300 rounded focus:ring-purple-500"
                                    />
                                    <label htmlFor="attachedFileRequired" className="mr-2 block text-sm text-gray-900">پیوست فایل الزامی است</label>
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

export default RequestTypes;