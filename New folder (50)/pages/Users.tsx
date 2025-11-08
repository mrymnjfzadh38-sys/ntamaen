
import React, { useState, useEffect, useMemo } from 'react';
import { getSystemUsers, getRoles, updateSystemUser, deleteSystemUser } from '../services/identityService';
import { getOrgUnits } from '../services/organizationService';
import { SystemUser, Role, OrganizationalUnit } from '../types';
import { PencilIcon, TrashIcon } from '../components/Icons';

const Users: React.FC = () => {
    const [allUsers, setAllUsers] = useState<SystemUser[]>([]);
    const [roles, setRoles] = useState<Role[]>([]);
    const [orgUnits, setOrgUnits] = useState<OrganizationalUnit[]>([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [currentUser, setCurrentUser] = useState<Partial<SystemUser> | null>(null);
    const [newPassword, setNewPassword] = useState('');
    const [searchTerm, setSearchTerm] = useState('');

    const roleMap = useMemo(() => new Map(roles.map(r => [r.id, r.title])), [roles]);
    const orgUnitMap = useMemo(() => new Map(orgUnits.map(u => [u.id, u.title])), [orgUnits]);

    const fetchData = async () => {
        setLoading(true);
        try {
            const [usersData, rolesData, orgUnitsData] = await Promise.all([
                getSystemUsers(),
                getRoles(),
                getOrgUnits()
            ]);
            setAllUsers(usersData);
            setRoles(rolesData);
            setOrgUnits(orgUnitsData);
        } catch (error) {
            console.error("Failed to fetch data:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const usersWithCredentials = useMemo(() => allUsers.filter(u => u.username), [allUsers]);

    const filteredUsers = useMemo(() => {
        if (!searchTerm.trim()) return usersWithCredentials;
        const lowercasedFilter = searchTerm.toLowerCase();
        return usersWithCredentials.filter(user =>
            user.fullName.toLowerCase().includes(lowercasedFilter) ||
            user.username?.toLowerCase().includes(lowercasedFilter)
        );
    }, [usersWithCredentials, searchTerm]);

    const handleOpenModal = (user: SystemUser) => {
        setCurrentUser({ ...user });
        setNewPassword('');
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setCurrentUser(null);
    };

    const handleSave = async () => {
        if (!currentUser || !currentUser.id) return;

        try {
            const dataToUpdate = { ...currentUser } as SystemUser;
            if (newPassword) {
                dataToUpdate.password = newPassword;
            }
            const updatedUsers = await updateSystemUser(dataToUpdate);
            setAllUsers(updatedUsers);
            handleCloseModal();
        } catch (error) {
            console.error("Failed to update user:", error);
            alert("خطا در ویرایش کاربر.");
        }
    };

    const handleDelete = async (userId: number, fullName: string) => {
        if (window.confirm(`آیا از حذف دسترسی کاربر "${fullName}" اطمینان دارید؟ این عمل نام کاربری را حذف کرده و کاربر را غیرفعال می‌کند.`)) {
            try {
                const updatedUsers = await deleteSystemUser(userId);
                setAllUsers(updatedUsers);
            } catch (error) {
                console.error("Failed to delete user access:", error);
                alert("خطا در حذف دسترسی کاربر.");
            }
        }
    };
    
    if (loading) {
        return <div className="text-center p-10">در حال بارگذاری...</div>;
    }

    return (
        <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-semibold">مدیریت کاربران</h2>
                <input
                    type="text"
                    placeholder="جستجو در نام یا شناسه کاربری..."
                    className="p-2 border border-gray-300 rounded-md text-sm w-64"
                    value={searchTerm}
                    onChange={e => setSearchTerm(e.target.value)}
                />
            </div>
            <div className="overflow-x-auto border rounded-lg">
                <table className="w-full text-sm text-right">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="p-3 font-semibold">نام کامل</th>
                            <th className="p-3 font-semibold">شناسه کاربری</th>
                            <th className="p-3 font-semibold">واحد سازمانی</th>
                            <th className="p-3 font-semibold">نقش</th>
                            <th className="p-3 font-semibold">وضعیت</th>
                            <th className="p-3 font-semibold">عملیات</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredUsers.map((user) => (
                            <tr key={user.id} className="border-b hover:bg-gray-50">
                                <td className="p-3">{user.fullName}</td>
                                <td className="p-3 font-mono text-xs">{user.username}</td>
                                <td className="p-3">{orgUnitMap.get(user.unitId) || '---'}</td>
                                <td className="p-3">{roleMap.get(user.roleId) || '---'}</td>
                                <td className="p-3">
                                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${user.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                                        {user.status === 'active' ? 'فعال' : 'غیرفعال'}
                                    </span>
                                </td>
                                <td className="p-3">
                                    <div className="flex space-x-2">
                                        <button onClick={() => handleOpenModal(user)} className="text-blue-600 hover:text-blue-800" title="ویرایش"><PencilIcon /></button>
                                        <button onClick={() => handleDelete(user.id, user.fullName)} className="text-red-600 hover:text-red-800" title="حذف دسترسی"><TrashIcon /></button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                         {filteredUsers.length === 0 && !loading && (
                            <tr><td colSpan={6} className="text-center p-4 text-gray-500">هیچ کاربری یافت نشد.</td></tr>
                        )}
                    </tbody>
                </table>
            </div>

            {isModalOpen && currentUser && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
                    <div className="bg-white p-8 rounded-lg shadow-xl w-full max-w-lg">
                        <h3 className="text-xl font-bold mb-6">ویرایش کاربر: {currentUser.fullName}</h3>
                        <form onSubmit={(e) => { e.preventDefault(); handleSave(); }}>
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">شناسه کاربری</label>
                                    <input type="text" value={currentUser.username || ''} onChange={e => setCurrentUser({ ...currentUser, username: e.target.value })} className="w-full p-2 border border-gray-300 rounded-md" required />
                                </div>
                                 <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">نقش</label>
                                    <select value={currentUser.roleId || ''} onChange={e => setCurrentUser({ ...currentUser, roleId: Number(e.target.value)})} className="w-full p-2 border border-gray-300 rounded-md bg-white">
                                        {roles.map(role => <option key={role.id} value={role.id}>{role.title}</option>)}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">وضعیت</label>
                                    <select value={currentUser.status || 'active'} onChange={e => setCurrentUser({ ...currentUser, status: e.target.value as 'active' | 'inactive' })} className="w-full p-2 border border-gray-300 rounded-md bg-white">
                                        <option value="active">فعال</option>
                                        <option value="inactive">غیرفعال</option>
                                    </select>
                                </div>
                                <div className="border-t pt-4">
                                     <label className="block text-sm font-medium text-gray-700 mb-1">بازنشانی گذرواژه (اختیاری)</label>
                                    <input type="password" value={newPassword} onChange={e => setNewPassword(e.target.value)} placeholder="گذرواژه جدید را وارد کنید" className="w-full p-2 border border-gray-300 rounded-md" />
                                </div>
                                <div className="space-y-2">
                                     <div className="flex items-center">
                                        <input id="forceChange" type="checkbox" checked={currentUser.forcePasswordChange || false} onChange={e => setCurrentUser({ ...currentUser, forcePasswordChange: e.target.checked })} className="h-4 w-4 text-indigo-600" />
                                        <label htmlFor="forceChange" className="mr-2 text-sm text-gray-900">الزام به تغییر گذرواژه در ورود بعدی</label>
                                    </div>
                                    <div className="flex items-center">
                                        <input id="neverExpires" type="checkbox" checked={currentUser.passwordNeverExpires || false} onChange={e => setCurrentUser({ ...currentUser, passwordNeverExpires: e.target.checked })} className="h-4 w-4 text-indigo-600" />
                                        <label htmlFor="neverExpires" className="mr-2 text-sm text-gray-900">عمر گذرواژه بدون محدودیت</label>
                                    </div>
                                </div>
                            </div>
                            <div className="mt-8 flex justify-end space-x-3">
                                <button type="button" onClick={handleCloseModal} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300">انصراف</button>
                                <button type="submit" className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700">ذخیره تغییرات</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Users;
