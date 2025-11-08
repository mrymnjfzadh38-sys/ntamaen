
import React, { useState, useEffect, useMemo } from 'react';
import { getRoles, addRole, updateRole, deleteRole } from '../services/identityService';
import { Role } from '../types';
import { PencilIcon, TrashIcon } from '../components/Icons';

const StatusBadge: React.FC<{ status: 'فعال' | 'غیرفعال' }> = ({ status }) => (
    <span className={`px-2 py-1 text-xs font-medium rounded-full ${status === 'فعال' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
        {status}
    </span>
);

const RolesManagement: React.FC = () => {
    const [roles, setRoles] = useState<Role[]>([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [currentRole, setCurrentRole] = useState<Partial<Role> | null>(null);
    const [searchTerm, setSearchTerm] = useState('');

    const fetchData = async () => {
        setLoading(true);
        try {
            const data = await getRoles();
            setRoles(data);
        } catch (error) {
            console.error("Failed to fetch roles:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const filteredRoles = useMemo(() => {
        if (!searchTerm.trim()) return roles;
        const lowercasedFilter = searchTerm.toLowerCase();
        return roles.filter(role => role.title.toLowerCase().includes(lowercasedFilter));
    }, [roles, searchTerm]);

    const handleOpenModal = (role: Role | null) => {
        setCurrentRole(role ? { ...role } : { title: '', description: '', status: 'فعال', userCount: 0 });
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setCurrentRole(null);
    };

    const handleSave = async () => {
        if (!currentRole || !currentRole.title) {
            alert('لطفا عنوان نقش را وارد کنید.');
            return;
        }

        try {
            let updatedRoles;
            if (currentRole.id) {
                updatedRoles = await updateRole(currentRole as Role);
            } else {
                updatedRoles = await addRole(currentRole as Omit<Role, 'id'>);
            }
            setRoles(updatedRoles);
            handleCloseModal();
        } catch (error) {
            console.error("Failed to save role:", error);
            alert("خطا در ذخیره سازی نقش.");
        }
    };

    const handleDelete = async (roleId: number) => {
        const roleToDelete = roles.find(r => r.id === roleId);
        if (roleToDelete && window.confirm(`آیا از حذف نقش "${roleToDelete.title}" اطمینان دارید؟`)) {
            try {
                const updatedRoles = await deleteRole(roleId);
                setRoles(updatedRoles);
            } catch (error) {
                console.error("Failed to delete role:", error);
                alert("خطا در حذف نقش.");
            }
        }
    };

    if (loading) {
        return <div className="text-center p-10">در حال بارگذاری...</div>;
    }

    return (
        <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-semibold">مدیریت نقش‌ها</h2>
                <div className="flex items-center space-x-2">
                    <input
                        type="text"
                        placeholder="جستجو بر اساس عنوان نقش..."
                        className="p-2 border border-gray-300 rounded-md text-sm w-64"
                        value={searchTerm}
                        onChange={e => setSearchTerm(e.target.value)}
                    />
                    <button onClick={() => handleOpenModal(null)} className="bg-blue-500 text-white px-4 py-2 rounded-md hover:bg-blue-600 transition-colors">
                        افزودن نقش جدید
                    </button>
                </div>
            </div>
            <div className="overflow-x-auto border rounded-lg">
                <table className="w-full text-sm text-right">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="p-3 font-semibold">عنوان نقش</th>
                            <th className="p-3 font-semibold">توضیحات</th>
                            <th className="p-3 font-semibold">تعداد کاربران</th>
                            <th className="p-3 font-semibold">وضعیت</th>
                            <th className="p-3 font-semibold">عملیات</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredRoles.map((role) => (
                            <tr key={role.id} className="border-b hover:bg-gray-50">
                                <td className="p-3">{role.title}</td>
                                <td className="p-3">{role.description}</td>
                                <td className="p-3">{role.userCount} نفر</td>
                                <td className="p-3"><StatusBadge status={role.status} /></td>
                                <td className="p-3">
                                    <div className="flex space-x-2">
                                        <button onClick={() => handleOpenModal(role)} className="text-blue-600 hover:text-blue-800" title="ویرایش"><PencilIcon /></button>
                                        <button onClick={() => handleDelete(role.id)} className="text-red-600 hover:text-red-800" title="حذف"><TrashIcon /></button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                         {filteredRoles.length === 0 && !loading && (
                            <tr>
                                <td colSpan={5} className="text-center p-4 text-gray-500">
                                    هیچ نتیجه‌ای یافت نشد.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {isModalOpen && currentRole && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
                    <div className="bg-white p-8 rounded-lg shadow-xl w-full max-w-md">
                        <h3 className="text-xl font-bold mb-6">{currentRole.id ? 'ویرایش نقش' : 'افزودن نقش جدید'}</h3>
                        <form onSubmit={(e) => { e.preventDefault(); handleSave(); }}>
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">عنوان نقش</label>
                                    <input type="text" value={currentRole.title || ''} onChange={e => setCurrentRole({ ...currentRole, title: e.target.value })} className="w-full p-2 border border-gray-300 rounded-md" required />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">توضیحات</label>
                                    <textarea value={currentRole.description || ''} onChange={e => setCurrentRole({ ...currentRole, description: e.target.value })} className="w-full p-2 border border-gray-300 rounded-md" rows={3}></textarea>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">وضعیت</label>
                                    <select value={currentRole.status || 'فعال'} onChange={e => setCurrentRole({ ...currentRole, status: e.target.value as 'فعال' | 'غیرفعال' })} className="w-full p-2 border border-gray-300 rounded-md bg-white">
                                        <option value="فعال">فعال</option>
                                        <option value="غیرفعال">غیرفعال</option>
                                    </select>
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

export default RolesManagement;