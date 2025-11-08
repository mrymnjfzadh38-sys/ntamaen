import React, { useState, useEffect, useMemo } from 'react';
import { getPettyCashHolders, updatePettyCashHolder, updateAllPettyCashLimits } from '../services/identityService';
import { getRequests } from '../services/requestService';
import { getOrgUnits } from '../services/organizationService';
import { PettyCashHolder, Request, OrganizationalUnit, SystemUser, RequestStatus } from '../types';
import { PencilIcon } from '../components/Icons';

interface EnrichedPettyCashHolder extends PettyCashHolder {
    usedAmount: number;
}

interface PettyCashManagementProps {
    currentUser: SystemUser;
}

const PettyCashManagement: React.FC<PettyCashManagementProps> = ({ currentUser }) => {
    const [holders, setHolders] = useState<PettyCashHolder[]>([]);
    const [requests, setRequests] = useState<Request[]>([]);
    const [orgUnits, setOrgUnits] = useState<OrganizationalUnit[]>([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [currentHolder, setCurrentHolder] = useState<Partial<EnrichedPettyCashHolder> | null>(null);
    const [globalLimit, setGlobalLimit] = useState<number | ''>('');
    const [isSettingGlobalLimit, setIsSettingGlobalLimit] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');

    const orgUnitMap = useMemo(() => new Map(orgUnits.map(u => [u.id, u.title])), [orgUnits]);

    const fetchData = async () => {
        setLoading(true);
        try {
            const [holdersData, requestsData, orgUnitsData] = await Promise.all([
                getPettyCashHolders(),
                getRequests(),
                getOrgUnits(),
            ]);
            setHolders(holdersData);
            setRequests(requestsData);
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

    const enrichedHolders = useMemo((): EnrichedPettyCashHolder[] => {
        const usedAmounts = new Map<string, number>();
        requests
            .filter(r => 
                r.subject.includes('ارسال هزینه تنخواه') &&
                (r.status === RequestStatus.InProgress || r.status === RequestStatus.Pending)
            )
            .forEach(r => {
                const currentAmount = usedAmounts.get(r.applicant) || 0;
                usedAmounts.set(r.applicant, currentAmount + r.amount.rial);
            });
        
        return holders.map(holder => ({
            ...holder,
            usedAmount: usedAmounts.get(holder.fullName) || 0,
        }));
    }, [holders, requests]);

    const filteredHolders = useMemo(() => {
        const isAdmin = currentUser.roleId === 4;
        const lowercasedFilter = searchTerm.toLowerCase();

        return enrichedHolders.filter(holder => {
            const userUnitMatch = isAdmin || holder.associatedCenterId === currentUser.unitId;
            if (!userUnitMatch) return false;

            const unitName = orgUnitMap.get(holder.associatedCenterId || '') || '';
            const searchMatch = holder.fullName.toLowerCase().includes(lowercasedFilter) ||
                                unitName.toLowerCase().includes(lowercasedFilter);
            
            return searchMatch;
        });
    }, [enrichedHolders, searchTerm, currentUser, orgUnitMap]);


    const handleOpenModal = (holder: EnrichedPettyCashHolder) => {
        setCurrentHolder({ ...holder });
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setCurrentHolder(null);
    };

    const handleSave = async () => {
        if (!currentHolder || !currentHolder.id) return;
        try {
            const { usedAmount, ...holderToUpdate } = currentHolder;
            const updatedHolders = await updatePettyCashHolder(holderToUpdate as PettyCashHolder);
            setHolders(updatedHolders);
            handleCloseModal();
        } catch (error) {
            console.error("Failed to update holder:", error);
            alert("خطا در ویرایش.");
        }
    };

    const handleSetGlobalLimit = async () => {
        if (globalLimit === '' || globalLimit < 0) {
            alert('لطفا یک مبلغ معتبر وارد کنید.');
            return;
        }
        if (window.confirm(`آیا از اعمال سقف تنخواه ${Number(globalLimit).toLocaleString()} ریال برای همه تنخواه بگیران اطمینان دارید؟`)) {
            setIsSettingGlobalLimit(true);
            try {
                const limitAsNumber = Number(globalLimit);
                const updatedHolders = await updateAllPettyCashLimits(limitAsNumber);
                setHolders(updatedHolders);
                setGlobalLimit('');
                alert('سقف تنخواه با موفقیت برای همه اعمال شد.');
            } catch (error) {
                console.error("Failed to set global limit:", error);
                alert('خطا در اعمال سقف سراسری.');
            } finally {
                setIsSettingGlobalLimit(false);
            }
        }
    };

    if (loading) {
        return <div className="text-center p-10">در حال بارگذاری...</div>;
    }

    return (
        <div className="space-y-6">
            <div className="bg-white p-6 rounded-lg shadow">
                <h2 className="text-lg font-semibold mb-4">تنظیمات سراسری</h2>
                <div className="flex items-center space-x-3 space-x-reverse">
                    <label htmlFor="globalLimitInput" className="text-sm font-medium">سقف تنخواه سالانه:</label>
                    <input
                        id="globalLimitInput"
                        type="number"
                        placeholder="مبلغ به ریال"
                        className="p-2 border border-gray-300 rounded-md text-sm w-48"
                        value={globalLimit}
                        onChange={e => setGlobalLimit(e.target.value === '' ? '' : Number(e.target.value))}
                    />
                    <button 
                        onClick={handleSetGlobalLimit} 
                        disabled={isSettingGlobalLimit}
                        className="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700 transition-colors text-sm disabled:bg-indigo-400 disabled:cursor-not-allowed"
                    >
                        {isSettingGlobalLimit ? 'در حال اعمال...' : 'اعمال برای همه'}
                    </button>
                </div>
            </div>

            <div className="bg-white p-6 rounded-lg shadow">
                 <div className="flex justify-between items-center mb-4">
                    <h2 className="text-lg font-semibold">لیست تنخواه بگیران</h2>
                    <input
                        type="text"
                        placeholder="جستجو نام یا واحد..."
                        className="p-2 border border-gray-300 rounded-md text-sm w-64"
                        value={searchTerm}
                        onChange={e => setSearchTerm(e.target.value)}
                    />
                </div>
                <div className="overflow-x-auto border rounded-lg">
                    <table className="w-full text-sm text-right">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="p-3 font-semibold">نام</th>
                                <th className="p-3 font-semibold">واحد سازمانی</th>
                                <th className="p-3 font-semibold">سقف تنخواه (ریال)</th>
                                <th className="p-3 font-semibold">میزان مصرف</th>
                                <th className="p-3 font-semibold">مانده مجاز (ریال)</th>
                                <th className="p-3 font-semibold">عملیات</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredHolders.map((holder) => {
                                const remaining = holder.pettyCashLimit - holder.usedAmount;
                                const usagePercentage = holder.pettyCashLimit > 0 ? (holder.usedAmount / holder.pettyCashLimit) * 100 : 0;
                                return (
                                    <tr key={holder.id} className="border-b hover:bg-gray-50">
                                        <td className="p-3 font-medium">{holder.fullName}</td>
                                        <td className="p-3 text-gray-600">{orgUnitMap.get(holder.associatedCenterId || '') || '---'}</td>
                                        <td className="p-3">{holder.pettyCashLimit.toLocaleString()}</td>
                                        <td className="p-3">
                                            <div className="flex items-center">
                                                <div className="w-full bg-gray-200 rounded-full h-2.5 mr-2">
                                                    <div className="bg-blue-600 h-2.5 rounded-full" style={{ width: `${Math.min(usagePercentage, 100)}%` }}></div>
                                                </div>
                                                <span className="text-xs font-semibold whitespace-nowrap">{Math.round(usagePercentage)}%</span>
                                            </div>
                                        </td>
                                        <td className={`p-3 font-semibold ${remaining < 0 ? 'text-red-600' : 'text-green-600'}`}>{remaining.toLocaleString()}</td>
                                        <td className="p-3">
                                            <button onClick={() => handleOpenModal(holder)} className="text-blue-600 hover:text-blue-800" title="ویرایش سقف تنخواه">
                                                <PencilIcon />
                                            </button>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>

            {isModalOpen && currentHolder && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
                    <div className="bg-white p-8 rounded-lg shadow-xl w-full max-w-md">
                        <h3 className="text-xl font-bold mb-6">ویرایش سقف تنخواه برای {currentHolder.fullName}</h3>
                        <form onSubmit={(e) => { e.preventDefault(); handleSave(); }}>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">سقف تنخواه (ریال)</label>
                                <input 
                                  type="number" 
                                  value={currentHolder.pettyCashLimit || ''} 
                                  onChange={e => setCurrentHolder({ ...currentHolder, pettyCashLimit: Number(e.target.value) })} 
                                  className="w-full p-2 border border-gray-300 rounded-md" 
                                  required 
                                />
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

export default PettyCashManagement;
