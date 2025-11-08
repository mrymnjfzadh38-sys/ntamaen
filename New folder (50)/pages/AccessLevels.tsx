import React, { useState, useEffect, useMemo } from 'react';
import * as accessService from '../services/accessService';
import { getRoles } from '../services/identityService';
import { AccessLevel, Role } from '../types';
import { PencilIcon, TrashIcon, ChevronDownIcon } from '../components/Icons';
import { PERMISSIONS } from '../data/permissions';

const AccessLevels: React.FC = () => {
    const [accessLevels, setAccessLevels] = useState<AccessLevel[]>([]);
    const [roles, setRoles] = useState<Role[]>([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [currentLevel, setCurrentLevel] = useState<Partial<AccessLevel> | null>(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [openPermissionGroups, setOpenPermissionGroups] = useState<string[]>([]);

    const roleMap = useMemo(() => new Map(roles.map(r => [r.id, r.title])), [roles]);

    const fetchData = async () => {
        setLoading(true);
        try {
            const [levelsData, rolesData] = await Promise.all([accessService.getAccessLevels(), getRoles()]);
            setAccessLevels(levelsData);
            setRoles(rolesData);
        } catch (error) {
            console.error("Failed to fetch data:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const filteredLevels = useMemo(() => {
        if (!searchTerm.trim()) return accessLevels;
        const lowercasedFilter = searchTerm.toLowerCase();
        return accessLevels.filter(level => level.title.toLowerCase().includes(lowercasedFilter));
    }, [accessLevels, searchTerm]);

    const handleOpenModal = (level: AccessLevel | null) => {
        setCurrentLevel(level ? { ...level, permissions: level.permissions || [] } : { title: '', description: '', roleIds: [], permissions: [] });
        setOpenPermissionGroups(Object.keys(PERMISSIONS)); // Open all groups by default
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setCurrentLevel(null);
    };

    const handleRoleSelection = (roleId: number) => {
        if (!currentLevel) return;
        const currentRoleIds = currentLevel.roleIds || [];
        const newRoleIds = currentRoleIds.includes(roleId)
            ? currentRoleIds.filter(id => id !== roleId)
            : [...currentRoleIds, roleId];
        setCurrentLevel({ ...currentLevel, roleIds: newRoleIds });
    };

    const handlePermissionSelection = (permissionKey: string) => {
        if (!currentLevel) return;
        const currentPermissions = currentLevel.permissions || [];
        const newPermissions = currentPermissions.includes(permissionKey)
            ? currentPermissions.filter(p => p !== permissionKey)
            : [...currentPermissions, permissionKey];
        setCurrentLevel({ ...currentLevel, permissions: newPermissions });
    };
    
    const togglePermissionGroup = (groupKey: string) => {
        setOpenPermissionGroups(prev => 
            prev.includes(groupKey) ? prev.filter(g => g !== groupKey) : [...prev, groupKey]
        );
    };

    const handleSave = async () => {
        if (!currentLevel || !currentLevel.title) {
            alert('لطفا عنوان سطح دسترسی را وارد کنید.');
            return;
        }

        try {
            let updatedLevels;
            if (currentLevel.id) {
                updatedLevels = await accessService.updateAccessLevel(currentLevel as AccessLevel);
            } else {
                updatedLevels = await accessService.addAccessLevel(currentLevel as Omit<AccessLevel, 'id'>);
            }
            setAccessLevels(updatedLevels);
            handleCloseModal();
        } catch (error) {
            console.error("Failed to save access level:", error);
            alert("خطا در ذخیره سازی سطح دسترسی.");
        }
    };

    const handleDelete = async (levelId: number) => {
        const levelToDelete = accessLevels.find(l => l.id === levelId);
        if (levelToDelete && window.confirm(`آیا از حذف سطح دسترسی "${levelToDelete.title}" اطمینان دارید؟`)) {
            try {
                const updatedLevels = await accessService.deleteAccessLevel(levelId);
                setAccessLevels(updatedLevels);
            } catch (error) {
                console.error("Failed to delete access level:", error);
                alert("خطا در حذف سطح دسترسی.");
            }
        }
    };

    if (loading) {
        return <div className="text-center p-10">در حال بارگذاری...</div>;
    }

    return (
        <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-semibold">مدیریت سطوح دسترسی</h2>
                <div className="flex items-center space-x-2">
                    <input
                        type="text"
                        placeholder="جستجو بر اساس عنوان..."
                        className="p-2 border border-gray-300 rounded-md text-sm w-64"
                        value={searchTerm}
                        onChange={e => setSearchTerm(e.target.value)}
                    />
                    <button onClick={() => handleOpenModal(null)} className="bg-blue-500 text-white px-4 py-2 rounded-md hover:bg-blue-600 transition-colors">
                        افزودن سطح دسترسی
                    </button>
                </div>
            </div>
            <div className="overflow-x-auto border rounded-lg">
                <table className="w-full text-sm text-right">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="p-3 font-semibold">عنوان دسترسی</th>
                            <th className="p-3 font-semibold">توضیحات</th>
                            <th className="p-3 font-semibold">نقش‌های متصل</th>
                            <th className="p-3 font-semibold">عملیات</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredLevels.map((level) => (
                            <tr key={level.id} className="border-b hover:bg-gray-50">
                                <td className="p-3">{level.title}</td>
                                <td className="p-3">{level.description}</td>
                                <td className="p-3">
                                    <div className="flex flex-wrap gap-1">
                                    {level.roleIds.length > 0 ? level.roleIds.map(roleId => (
                                        <span key={roleId} className="bg-purple-100 text-purple-800 text-xs font-medium px-2.5 py-0.5 rounded-full">
                                            {roleMap.get(roleId) || 'نامشخص'}
                                        </span>
                                    )) : '---'}
                                    </div>
                                </td>
                                <td className="p-3">
                                    <div className="flex space-x-2">
                                        <button onClick={() => handleOpenModal(level)} className="text-blue-600 hover:text-blue-800" title="ویرایش"><PencilIcon /></button>
                                        <button onClick={() => handleDelete(level.id)} className="text-red-600 hover:text-red-800" title="حذف"><TrashIcon /></button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                         {filteredLevels.length === 0 && !loading && (
                            <tr>
                                <td colSpan={4} className="text-center p-4 text-gray-500">
                                    هیچ نتیجه‌ای یافت نشد.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {isModalOpen && currentLevel && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 p-4">
                    <div className="bg-white p-8 rounded-lg shadow-xl w-full max-w-3xl max-h-[90vh] flex flex-col">
                        <h3 className="text-xl font-bold mb-6 flex-shrink-0">{currentLevel.id ? 'ویرایش سطح دسترسی' : 'افزودن سطح دسترسی'}</h3>
                        <form onSubmit={(e) => { e.preventDefault(); handleSave(); }} className="flex-1 overflow-y-auto pr-2 space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">عنوان دسترسی</label>
                                <input type="text" value={currentLevel.title || ''} onChange={e => setCurrentLevel({ ...currentLevel, title: e.target.value })} className="w-full p-2 border border-gray-300 rounded-md" required />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">توضیحات</label>
                                <textarea value={currentLevel.description || ''} onChange={e => setCurrentLevel({ ...currentLevel, description: e.target.value })} className="w-full p-2 border border-gray-300 rounded-md" rows={2}></textarea>
                            </div>
                            
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">دسترسی‌ها</label>
                                <div className="border p-3 rounded-md max-h-60 overflow-y-auto space-y-1 bg-gray-50">
                                    {Object.entries(PERMISSIONS).map(([groupKey, group]) => (
                                        <div key={groupKey} className="border-b last:border-b-0">
                                            <div onClick={() => togglePermissionGroup(groupKey)} className="flex justify-between items-center p-2 cursor-pointer hover:bg-gray-100 rounded-md">
                                                <span className="font-semibold text-sm">{group.title}</span>
                                                <ChevronDownIcon className={`w-5 h-5 transition-transform ${openPermissionGroups.includes(groupKey) ? '-rotate-180' : ''}`} />
                                            </div>
                                            {openPermissionGroups.includes(groupKey) && (
                                                <div className="p-3 grid grid-cols-1 md:grid-cols-2 gap-x-4 gap-y-2 bg-white">
                                                    {Object.entries(group.items).map(([permissionKey, permissionLabel]) => (
                                                        <div key={permissionKey} className="flex items-center">
                                                            <input
                                                                id={permissionKey}
                                                                type="checkbox"
                                                                checked={(currentLevel.permissions || []).includes(permissionKey)}
                                                                onChange={() => handlePermissionSelection(permissionKey)}
                                                                className="h-4 w-4 text-purple-600 border-gray-300 rounded focus:ring-purple-500"
                                                            />
                                                            <label htmlFor={permissionKey} className="mr-2 text-sm text-gray-900">{permissionLabel}</label>
                                                        </div>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">اختصاص به نقش‌ها</label>
                                <div className="grid grid-cols-2 md:grid-cols-3 gap-2 border p-3 rounded-md max-h-48 overflow-y-auto">
                                    {roles.map(role => (
                                        <div key={role.id} className="flex items-center">
                                            <input
                                                id={`role-${role.id}`}
                                                type="checkbox"
                                                checked={(currentLevel.roleIds || []).includes(role.id)}
                                                onChange={() => handleRoleSelection(role.id)}
                                                className="h-4 w-4 text-purple-600 border-gray-300 rounded focus:ring-purple-500"
                                            />
                                            <label htmlFor={`role-${role.id}`} className="mr-2 text-sm text-gray-900">{role.title}</label>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </form>
                         <div className="mt-8 flex justify-end space-x-3 flex-shrink-0">
                            <button type="button" onClick={handleCloseModal} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300">انصراف</button>
                            <button type="button" onClick={handleSave} className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700">ذخیره</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AccessLevels;