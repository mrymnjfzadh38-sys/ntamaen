
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { getBankAccounts, addBankAccount, updateBankAccount, deleteBankAccount } from '../services/bankAccountService';
import * as identityService from '../services/identityService';
import { BankAccount, SystemUser, Beneficiary, PettyCashHolder } from '../types';
import { PencilIcon, TrashIcon } from '../components/Icons';

type AllPersonTypes = (SystemUser | Beneficiary | PettyCashHolder) & { type: 'user' | 'beneficiary' | 'pettyCash' };

const BankAccounts: React.FC = () => {
    const [accounts, setAccounts] = useState<BankAccount[]>([]);
    const [allPersons, setAllPersons] = useState<AllPersonTypes[]>([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [currentAccount, setCurrentAccount] = useState<Partial<BankAccount> | null>(null);
    const [searchTerm, setSearchTerm] = useState('');

    const [ownerSearch, setOwnerSearch] = useState('');
    const [filteredPersons, setFilteredPersons] = useState<AllPersonTypes[]>([]);
    const [isOwnerDropdownOpen, setIsOwnerDropdownOpen] = useState(false);
    const ownerInputRef = useRef<HTMLDivElement>(null);


    const personMap = useMemo(() => {
        const map = new Map<string, { name: string }>();
        allPersons.forEach(p => map.set(`${p.type}-${p.id}`, { name: p.fullName }));
        return map;
    }, [allPersons]);

    const fetchData = async () => {
        setLoading(true);
        try {
            const [accountsData, usersData, beneficiariesData, pettyCashData] = await Promise.all([
                getBankAccounts(),
                identityService.getSystemUsers(),
                identityService.getBeneficiaries(),
                identityService.getPettyCashHolders(),
            ]);
            setAccounts(accountsData);
            
            const combinedPersons: AllPersonTypes[] = [
                ...usersData.map(u => ({ ...u, type: 'user' as const })),
                ...beneficiariesData.map(b => ({ ...b, type: 'beneficiary' as const })),
                ...pettyCashData.map(p => ({ ...p, type: 'pettyCash' as const })),
            ];
            setAllPersons(combinedPersons);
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
            if (ownerInputRef.current && !ownerInputRef.current.contains(event.target as Node)) {
                setIsOwnerDropdownOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    const filteredAccounts = useMemo(() => {
        if (!searchTerm.trim()) return accounts;
        const lowercasedFilter = searchTerm.toLowerCase();
        return accounts.filter(acc =>
            acc.bankName.toLowerCase().includes(lowercasedFilter) ||
            acc.accountNumber.includes(lowercasedFilter) ||
            acc.iban.includes(lowercasedFilter) ||
            personMap.get(`${acc.ownerType}-${acc.ownerId}`)?.name.toLowerCase().includes(lowercasedFilter)
        );
    }, [accounts, searchTerm, personMap]);

    const handleOpenModal = (account: BankAccount | null) => {
        if (account) {
            setCurrentAccount({ ...account });
            const owner = personMap.get(`${account.ownerType}-${account.ownerId}`);
            setOwnerSearch(owner ? owner.name : '');
        } else {
             setCurrentAccount({ bankName: '', accountNumber: '', iban: '', ownerId: null, ownerType: null });
             setOwnerSearch('');
        }
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setCurrentAccount(null);
        setOwnerSearch('');
        setFilteredPersons([]);
        setIsOwnerDropdownOpen(false);
    };

    const handleSave = async () => {
        if (!currentAccount || !currentAccount.bankName || !currentAccount.accountNumber || !currentAccount.iban) {
            alert('لطفا تمام فیلدهای مربوط به حساب را تکمیل کنید.');
            return;
        }

        if (currentAccount.iban.length !== 24) {
            alert('شماره شبا باید دقیقا ۲۴ رقم باشد.');
            return;
        }

        try {
            let updatedAccounts;
            if (currentAccount.id) {
                updatedAccounts = await updateBankAccount(currentAccount as BankAccount);
            } else {
                updatedAccounts = await addBankAccount(currentAccount as Omit<BankAccount, 'id'>);
            }
            setAccounts(updatedAccounts);
            handleCloseModal();
        } catch (error) {
            console.error("Failed to save account:", error);
            alert("خطا در ذخیره سازی حساب.");
        }
    };

    const handleDelete = async (accountId: number) => {
        if (window.confirm(`آیا از حذف این شماره حساب اطمینان دارید؟`)) {
            try {
                const updatedAccounts = await deleteBankAccount(accountId);
                setAccounts(updatedAccounts);
            } catch (error) {
                console.error("Failed to delete account:", error);
                alert("خطا در حذف حساب.");
            }
        }
    };

    const handleOwnerSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const term = e.target.value;
        setOwnerSearch(term);
         if (!term) {
             setCurrentAccount(prev => prev ? { ...prev, ownerId: null, ownerType: null } : null);
        }

        if (term.length >= 3) {
            const filtered = allPersons.filter(p => p.fullName.toLowerCase().includes(term.toLowerCase()));
            setFilteredPersons(filtered);
            setIsOwnerDropdownOpen(true);
        } else {
            setFilteredPersons([]);
            setIsOwnerDropdownOpen(false);
        }
    };

    const handleSelectOwner = (person: AllPersonTypes) => {
        setCurrentAccount(prev => prev ? { ...prev, ownerId: person.id, ownerType: person.type } : null);
        setOwnerSearch(person.fullName);
        setIsOwnerDropdownOpen(false);
    };

    if (loading) {
        return <div className="text-center p-10">در حال بارگذاری...</div>;
    }

    return (
        <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-semibold">مدیریت شماره حساب‌ها</h2>
                <div className="flex items-center space-x-2">
                    <input
                        type="text"
                        placeholder="جستجو ..."
                        className="p-2 border border-gray-300 rounded-md text-sm w-64"
                        value={searchTerm}
                        onChange={e => setSearchTerm(e.target.value)}
                    />
                    <button onClick={() => handleOpenModal(null)} className="bg-blue-500 text-white px-4 py-2 rounded-md hover:bg-blue-600 transition-colors">
                        افزودن شماره حساب
                    </button>
                </div>
            </div>
            <div className="overflow-x-auto border rounded-lg">
                <table className="w-full text-sm text-right">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="p-3 font-semibold">نام بانک</th>
                            <th className="p-3 font-semibold">شماره حساب</th>
                            <th className="p-3 font-semibold">شماره شبا</th>
                            <th className="p-3 font-semibold">صاحب حساب</th>
                            <th className="p-3 font-semibold">عملیات</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredAccounts.map((account) => (
                            <tr key={account.id} className="border-b hover:bg-gray-50">
                                <td className="p-3">{account.bankName}</td>
                                <td className="p-3">{account.accountNumber}</td>
                                <td className="p-3">{account.iban}</td>
                                <td className="p-3">{personMap.get(`${account.ownerType}-${account.ownerId}`)?.name || '---'}</td>
                                <td className="p-3">
                                    <div className="flex space-x-2">
                                        <button onClick={() => handleOpenModal(account)} className="text-blue-600 hover:text-blue-800" title="ویرایش"><PencilIcon /></button>
                                        <button onClick={() => handleDelete(account.id)} className="text-red-600 hover:text-red-800" title="حذف"><TrashIcon /></button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                        {filteredAccounts.length === 0 && !loading && (
                            <tr><td colSpan={5} className="text-center p-4 text-gray-500">هیچ نتیجه‌ای یافت نشد.</td></tr>
                        )}
                    </tbody>
                </table>
            </div>

            {isModalOpen && currentAccount && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
                    <div className="bg-white p-8 rounded-lg shadow-xl w-full max-w-md">
                        <h3 className="text-xl font-bold mb-6">{currentAccount.id ? 'ویرایش شماره حساب' : 'افزودن شماره حساب'}</h3>
                        <form onSubmit={(e) => { e.preventDefault(); handleSave(); }}>
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">صاحب حساب</label>
                                    <div className="relative" ref={ownerInputRef}>
                                        <input
                                            type="text"
                                            placeholder="برای جستجو حداقل ۳ حرف وارد کنید"
                                            value={ownerSearch}
                                            onChange={handleOwnerSearchChange}
                                            onFocus={() => { if (ownerSearch.length >= 3) setIsOwnerDropdownOpen(true); }}
                                            className="w-full p-2 border border-gray-300 rounded-md"
                                            autoComplete="off"
                                        />
                                        {isOwnerDropdownOpen && filteredPersons.length > 0 && (
                                            <ul className="absolute z-10 w-full bg-white border border-gray-300 rounded-md mt-1 max-h-40 overflow-y-auto shadow-lg">
                                                {filteredPersons.map(person => (
                                                    <li key={`${person.type}-${person.id}`} className="p-2 cursor-pointer hover:bg-gray-100" onClick={() => handleSelectOwner(person)}>
                                                        {person.fullName}
                                                    </li>
                                                ))}
                                            </ul>
                                        )}
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">نام بانک</label>
                                    <input type="text" value={currentAccount.bankName || ''} onChange={e => setCurrentAccount({ ...currentAccount, bankName: e.target.value })} className="w-full p-2 border border-gray-300 rounded-md" required />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">شماره حساب</label>
                                    <input type="text" value={currentAccount.accountNumber || ''} onChange={e => setCurrentAccount({ ...currentAccount, accountNumber: e.target.value })} className="w-full p-2 border border-gray-300 rounded-md" required />
                                </div>
                                <div>
                                    <label htmlFor="iban" className="block text-sm font-medium text-gray-700 mb-1">شماره شبا (بدون IR)</label>
                                    <input
                                        id="iban"
                                        type="text"
                                        value={currentAccount.iban || ''}
                                        onChange={e => {
                                            const value = e.target.value.replace(/[^0-9]/g, '');
                                            if (value.length <= 24) {
                                                setCurrentAccount({ ...currentAccount, iban: value });
                                            }
                                        }}
                                        className="w-full p-2 border border-gray-300 rounded-md text-left"
                                        dir="ltr"
                                        required
                                        maxLength={24}
                                        pattern="\d{24}"
                                        title="شماره شبا باید ۲۴ رقم باشد"
                                    />
                                    <div className="text-xs text-gray-500 mt-1 text-left" dir="ltr">
                                        {(currentAccount.iban || '').length} / 24
                                    </div>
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

export default BankAccounts;