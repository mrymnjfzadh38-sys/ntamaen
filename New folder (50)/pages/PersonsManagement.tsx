
import React, { useState, useEffect, useMemo } from 'react';
import * as identityService from '../services/identityService';
import { getBankAccounts } from '../services/bankAccountService';
import { getOrgUnits } from '../services/organizationService';
import { SystemUser, Beneficiary, PettyCashHolder, OrganizationalUnit, Role, BankAccount } from '../types';
import { PencilIcon, TrashIcon } from '../components/Icons';

type ActiveTab = 'users' | 'beneficiaries' | 'pettyCash';
type ModalState = {
    isOpen: boolean;
    type: ActiveTab | null;
    data: Partial<SystemUser | Beneficiary | PettyCashHolder> | null;
}

const PersonsManagement: React.FC = () => {
    const [activeTab, setActiveTab] = useState<ActiveTab>('users');
    
    const [systemUsers, setSystemUsers] = useState<SystemUser[]>([]);
    const [beneficiaries, setBeneficiaries] = useState<Beneficiary[]>([]);
    const [pettyCashHolders, setPettyCashHolders] = useState<PettyCashHolder[]>([]);
    const [bankAccounts, setBankAccounts] = useState<BankAccount[]>([]);
    
    const [orgUnits, setOrgUnits] = useState<OrganizationalUnit[]>([]);
    const [roles, setRoles] = useState<Role[]>([]);
    
    const [loading, setLoading] = useState(true);
    const [modalState, setModalState] = useState<ModalState>({ isOpen: false, type: null, data: null });
    const [searchTerm, setSearchTerm] = useState('');

    const orgUnitMap = useMemo(() => new Map(orgUnits.map(u => [u.id, u.title])), [orgUnits]);
    const roleMap = useMemo(() => new Map(roles.map(r => [r.id, r.title])), [roles]);

    const fetchData = async () => {
        setLoading(true);
        try {
            const [usersData, beneficiariesData, pettyCashData, orgUnitsData, rolesData, accountsData] = await Promise.all([
                identityService.getSystemUsers(),
                identityService.getBeneficiaries(),
                identityService.getPettyCashHolders(),
                getOrgUnits(),
                identityService.getRoles(),
                getBankAccounts(),
            ]);
            setSystemUsers(usersData);
            setBeneficiaries(beneficiariesData);
            setPettyCashHolders(pettyCashData);
            setOrgUnits(orgUnitsData);
            setRoles(rolesData);
            setBankAccounts(accountsData);
        } catch (error) {
            console.error("Failed to fetch data:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleOpenModal = (type: ActiveTab, data: SystemUser | Beneficiary | PettyCashHolder | null) => {
        setModalState({ 
            isOpen: true, 
            type, 
            data: data ? { ...data } : {}
        });
    };

    const handleCloseModal = () => {
        setModalState({ isOpen: false, type: null, data: null });
    };

    const handleSave = async () => {
        if (!modalState.data || !('fullName' in modalState.data && modalState.data.fullName)) {
            alert('لطفا نام کامل را وارد کنید.');
            return;
        }

        try {
            switch (modalState.type) {
                case 'users':
                    const userData = modalState.data as Partial<SystemUser>;
                    const updatedUsers = userData.id
                        ? await identityService.updateSystemUser(userData as SystemUser)
                        : await identityService.addSystemUser(userData as Omit<SystemUser, 'id'>);
                    setSystemUsers(updatedUsers);
                    break;
                case 'beneficiaries':
                     const beneficiaryData = modalState.data as Partial<Beneficiary>;
                    const updatedBeneficiaries = beneficiaryData.id
                        ? await identityService.updateBeneficiary(beneficiaryData as Beneficiary)
                        : await identityService.addBeneficiary(beneficiaryData as Omit<Beneficiary, 'id'>);
                    setBeneficiaries(updatedBeneficiaries);
                    break;
                case 'pettyCash':
                    const pettyCashData = modalState.data as Partial<PettyCashHolder>;
                    const updatedPettyCash = pettyCashData.id
                        ? await identityService.updatePettyCashHolder(pettyCashData as PettyCashHolder)
                        : await identityService.addPettyCashHolder(pettyCashData as Omit<PettyCashHolder, 'id'>);
                    setPettyCashHolders(updatedPettyCash);
                    break;
            }
            handleCloseModal();
        } catch (error) {
            console.error("Failed to save data:", error);
            alert("خطا در ذخیره سازی.");
        }
    };

    const handleDelete = async (type: ActiveTab, id: number, name: string) => {
        if (window.confirm(`آیا از حذف "${name}" اطمینان دارید؟`)) {
            try {
                switch (type) {
                    case 'users':
                        setSystemUsers(await identityService.deleteSystemUser(id));
                        break;
                    case 'beneficiaries':
                        setBeneficiaries(await identityService.deleteBeneficiary(id));
                        break;
                    case 'pettyCash':
                        setPettyCashHolders(await identityService.deletePettyCashHolder(id));
                        break;
                }
            } catch (error) {
                console.error("Failed to delete data:", error);
                alert("خطا در حذف.");
            }
        }
    };
    
    const getAccountsForOwner = (ownerId: number, ownerType: 'user' | 'beneficiary' | 'pettyCash') => {
        return bankAccounts.filter(acc => acc.ownerId === ownerId && acc.ownerType === ownerType)
                           .map(acc => acc.accountNumber)
                           .join(', ');
    }

    const filteredData = useMemo(() => {
        const lowercasedFilter = searchTerm.toLowerCase();
        if (!searchTerm.trim()) {
            return { users: systemUsers, beneficiaries: beneficiaries, pettyCash: pettyCashHolders };
        }
        return {
            users: systemUsers.filter(u => u.fullName.toLowerCase().includes(lowercasedFilter) || u.nationalCode.includes(lowercasedFilter)),
            beneficiaries: beneficiaries.filter(b => b.fullName.toLowerCase().includes(lowercasedFilter) || b.nationalCode.includes(lowercasedFilter)),
            pettyCash: pettyCashHolders.filter(p => p.fullName.toLowerCase().includes(lowercasedFilter) || p.nationalCode.includes(lowercasedFilter)),
        };
    }, [searchTerm, systemUsers, beneficiaries, pettyCashHolders]);

    const renderActions = (type: ActiveTab, item: SystemUser | Beneficiary | PettyCashHolder) => (
        <td className="p-3">
            <div className="flex space-x-2">
                <button onClick={() => handleOpenModal(type, item)} className="text-blue-600 hover:text-blue-800" title="ویرایش"><PencilIcon /></button>
                <button onClick={() => handleDelete(type, item.id, item.fullName)} className="text-red-600 hover:text-red-800" title="حذف"><TrashIcon /></button>
            </div>
        </td>
    );

    const renderTable = (data: any[], headers: string[], renderRow: (item: any) => React.ReactElement) => (
        <div className="overflow-x-auto border rounded-lg">
            <table className="w-full text-sm text-right">
                <thead className="bg-gray-50">
                    <tr>
                        {headers.map(h => <th key={h} className="p-3 font-semibold">{h}</th>)}
                        <th className="p-3 font-semibold">عملیات</th>
                    </tr>
                </thead>
                <tbody>
                    {data.map(renderRow)}
                    {data.length === 0 && !loading && (
                        <tr><td colSpan={headers.length + 1} className="text-center p-4 text-gray-500">هیچ نتیجه‌ای یافت نشد.</td></tr>
                    )}
                </tbody>
            </table>
        </div>
    );
    
    const renderContent = () => {
        if (loading) return <div className="text-center p-10">در حال بارگذاری...</div>;

        switch (activeTab) {
            case 'users':
                return renderTable(filteredData.users, ['نام کامل', 'کد ملی', 'واحد سازمانی', 'نقش'], (user) => (
                    <tr key={user.id} className="border-b hover:bg-gray-50">
                        <td className="p-3">{user.fullName}</td>
                        <td className="p-3">{user.nationalCode || '---'}</td>
                        <td className="p-3">{orgUnitMap.get(user.unitId) || '---'}</td>
                        <td className="p-3">{roleMap.get(user.roleId) || '---'}</td>
                        {renderActions('users', user)}
                    </tr>
                ));
            case 'beneficiaries':
                return renderTable(filteredData.beneficiaries, ['نام کامل', 'کد ملی', 'شماره حساب‌های متصل'], (beneficiary) => (
                     <tr key={beneficiary.id} className="border-b hover:bg-gray-50">
                        <td className="p-3">{beneficiary.fullName}</td>
                        <td className="p-3">{beneficiary.nationalCode || '---'}</td>
                        <td className="p-3">{getAccountsForOwner(beneficiary.id, 'beneficiary') || '---'}</td>
                        {renderActions('beneficiaries', beneficiary)}
                    </tr>
                ));
            case 'pettyCash':
                return renderTable(filteredData.pettyCash, ['نام کامل', 'کد ملی', 'مرکز مرتبط', 'شماره حساب‌های متصل'], (holder) => (
                    <tr key={holder.id} className="border-b hover:bg-gray-50">
                        <td className="p-3">{holder.fullName}</td>
                        <td className="p-3">{holder.nationalCode || '---'}</td>
                        <td className="p-3">{orgUnitMap.get(holder.associatedCenterId || '') || '---'}</td>
                         <td className="p-3">{getAccountsForOwner(holder.id, 'pettyCash') || '---'}</td>
                        {renderActions('pettyCash', holder)}
                    </tr>
                ));
            default:
                return null;
        }
    };
    
    const tabTitles: Record<ActiveTab, string> = {
        users: 'کاربران سامانه',
        beneficiaries: 'ذی‌نفعان',
        pettyCash: 'اشخاص تنخواه بگیر',
    };

    return (
        <div className="bg-white p-6 rounded-lg shadow space-y-4">
             <div className="flex justify-between items-center">
                <h2 className="text-lg font-semibold">مدیریت اشخاص</h2>
                <div className="flex items-center space-x-2">
                    <input
                        type="text"
                        placeholder="جستجو بر اساس نام، کد ملی..."
                        className="p-2 border border-gray-300 rounded-md text-sm w-64"
                        value={searchTerm}
                        onChange={e => setSearchTerm(e.target.value)}
                    />
                    <button onClick={() => handleOpenModal(activeTab, null)} className="bg-blue-500 text-white px-4 py-2 rounded-md hover:bg-blue-600 transition-colors">
                        افزودن {tabTitles[activeTab]}
                    </button>
                </div>
            </div>

            <div className="border-b border-gray-200">
                <nav className="-mb-px flex space-x-4" aria-label="Tabs">
                    {Object.keys(tabTitles).map((tab) => (
                        <button
                            key={tab}
                            onClick={() => setActiveTab(tab as ActiveTab)}
                            className={`${
                                activeTab === tab
                                ? 'border-purple-500 text-purple-600'
                                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                            } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm`}
                        >
                            {tabTitles[tab as ActiveTab]}
                        </button>
                    ))}
                </nav>
            </div>

            {renderContent()}

            {modalState.isOpen && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
                    <div className="bg-white p-8 rounded-lg shadow-xl w-full max-w-md">
                        <h3 className="text-xl font-bold mb-6">
                            {modalState.data?.id ? 'ویرایش' : 'افزودن'} {tabTitles[modalState.type!]}
                        </h3>
                        <form onSubmit={(e) => { e.preventDefault(); handleSave(); }}>
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">نام کامل</label>
                                    <input type="text" value={(modalState.data as any)?.fullName || ''} onChange={e => setModalState(s => ({...s, data: {...s.data, fullName: e.target.value}}))} className="w-full p-2 border border-gray-300 rounded-md" required />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">کد ملی</label>
                                    <input type="text" value={(modalState.data as any)?.nationalCode || ''} onChange={e => setModalState(s => ({...s, data: {...s.data, nationalCode: e.target.value}}))} className="w-full p-2 border border-gray-300 rounded-md" />
                                </div>
                                {modalState.type === 'users' && (
                                    <>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">واحد سازمانی</label>
                                            <select value={(modalState.data as SystemUser)?.unitId || ''} onChange={e => setModalState(s => ({...s, data: {...s.data, unitId: e.target.value}}))} className="w-full p-2 border border-gray-300 rounded-md bg-white">
                                                <option value="">-- انتخاب واحد --</option>
                                                {orgUnits.map(unit => <option key={unit.id} value={unit.id}>{unit.title}</option>)}
                                            </select>
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">نقش</label>
                                            <select value={(modalState.data as SystemUser)?.roleId || ''} onChange={e => setModalState(s => ({...s, data: {...s.data, roleId: Number(e.target.value)}}))} className="w-full p-2 border border-gray-300 rounded-md bg-white">
                                                <option value="">-- انتخاب نقش --</option>
                                                {roles.map(role => <option key={role.id} value={role.id}>{role.title}</option>)}
                                            </select>
                                        </div>
                                    </>
                                )}
                                 {modalState.type === 'pettyCash' && (
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">مرکز مرتبط</label>
                                        <select value={(modalState.data as PettyCashHolder)?.associatedCenterId || ''} onChange={e => setModalState(s => ({...s, data: {...s.data, associatedCenterId: e.target.value}}))} className="w-full p-2 border border-gray-300 rounded-md bg-white">
                                            <option value="">-- انتخاب مرکز --</option>
                                            {orgUnits.map(unit => <option key={unit.id} value={unit.id}>{unit.title}</option>)}
                                        </select>
                                    </div>
                                )}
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

export default PersonsManagement;
