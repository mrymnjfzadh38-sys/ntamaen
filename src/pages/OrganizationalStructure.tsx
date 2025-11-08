import React, { useState, useEffect, useMemo, useRef } from 'react';
import { getSystemUsers, getOrgUnits, addOrgUnit, updateOrgUnit, deleteOrgUnit } from '../services/identityService';
import { SystemUser, OrganizationalUnit } from '../types';

interface FlattenedUnit {
    unit: OrganizationalUnit;
    depth: number;
}

const OrganizationalStructure: React.FC = () => {
    const [orgUnits, setOrgUnits] = useState<OrganizationalUnit[]>([]);
    const [systemUsers, setSystemUsers] = useState<SystemUser[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
    const [currentUnit, setCurrentUnit] = useState<OrganizationalUnit | null>(null);
    const [searchTerm, setSearchTerm] = useState<string>('');
    const [managerSearch, setManagerSearch] = useState<string>('');
    const [isManagerDropdownOpen, setIsManagerDropdownOpen] = useState<boolean>(false);
    const [filteredPersons, setFilteredPersons] = useState<SystemUser[]>([]);
    const managerInputRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [unitsData, usersData] = await Promise.all([
                    getOrgUnits(),
                    getSystemUsers()
                ]);
                setOrgUnits(unitsData);
                setSystemUsers(usersData);
            } catch (error) {
                console.error('خطا در بارگذاری داده‌ها:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (managerInputRef.current && !managerInputRef.current.contains(event.target as Node)) {
                setIsManagerDropdownOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const personMap = useMemo(() => {
        const map = new Map<string, string>();
        systemUsers.forEach(user => {
            map.set(user.id, user.fullName);
        });
        return map;
    }, [systemUsers]);

    const handleManagerChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        setManagerSearch(value);
        if (currentUnit) {
            const manager = systemUsers.find(u => u.fullName === value);
            setCurrentUnit({ ...currentUnit, managerId: manager ? manager.id : '' });
        }

        if (value.length >= 2) {
            const filtered = systemUsers.filter(user =>
                user.fullName.toLowerCase().includes(value.toLowerCase())
            );
            setFilteredPersons(filtered);
            setIsManagerDropdownOpen(true);
        } else {
            setIsManagerDropdownOpen(false);
        }
    };

    const handleSelectManager = (person: SystemUser) => {
        setManagerSearch(person.fullName);
        if (currentUnit) {
            setCurrentUnit({ ...currentUnit, managerId: person.id });
        }
        setIsManagerDropdownOpen(false);
    };

    const handleOpenModal = (unit: OrganizationalUnit | null) => {
        setCurrentUnit(unit || { id: '', title: '', code: '', managerId: '', parent: null });
        const manager = unit ? systemUsers.find(u => u.id === unit.managerId) : undefined;
        setManagerSearch(manager ? manager.fullName : '');
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setCurrentUnit(null);
        setManagerSearch('');
    };

    const handleSave = async () => {
        if (!currentUnit) return;

        try {
            if (currentUnit.id) {
                await updateOrgUnit(currentUnit.id, currentUnit);
                setOrgUnits(orgUnits.map(u => u.id === currentUnit.id ? currentUnit : u));
            } else {
                const newUnit = await addOrgUnit(currentUnit);
                setOrgUnits([...orgUnits, newUnit]);
            }
            handleCloseModal();
        } catch (error) {
            console.error('خطا در ذخیره‌سازی:', error);
        }
    };

    const handleDelete = async (id: string) => {
        if (window.confirm('آیا از حذف این واحد اطمینان دارید؟')) {
            try {
                await deleteOrgUnit(id);
                setOrgUnits(orgUnits.filter(u => u.id !== id));
            } catch (error) {
                console.error('خطا در حذف واحد:', error);
            }
        }
    };

    const PencilIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>;
    const TrashIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>;

    const flattenedUnits = useMemo(() => {
        const buildTree = (units: OrganizationalUnit[]) => {
            const result: FlattenedUnit[] = [];
            const parentTitles = new Set(units.map(u => u.parent).filter(Boolean));

            const traverse = (parentTitle: string | null, depth: number) => {
                units
                    .filter(u => u.parent === parentTitle)
                    .forEach(unit => {
                        result.push({ unit, depth });
                        traverse(unit.title, depth + 1);
                    });
            };

            traverse(null, 0);
            return result;
        };

        if (!searchTerm.trim()) {
            return buildTree(orgUnits);
        }

        const lowercasedFilter = searchTerm.toLowerCase();
        
        const unitIdMap = new Map<string, OrganizationalUnit>(orgUnits.map(u => [u.id, u]));
        const unitTitleMap = new Map<string, OrganizationalUnit>(orgUnits.map(u => [u.title, u]));
        const visibleUnitIds = new Set<string>();

        // Find matches and their ancestors
        orgUnits.forEach(unit => {
            const managerName = personMap.get(unit.managerId) || '';
            const matches = unit.title.toLowerCase().includes(lowercasedFilter) ||
                            unit.code.toLowerCase().includes(lowercasedFilter) ||
                            managerName.toLowerCase().includes(lowercasedFilter);

            if (matches) {
                let current: OrganizationalUnit | undefined = unit;
                while (current) {
                    visibleUnitIds.add(current.id);
                    current = current.parent ? unitTitleMap.get(current.parent) : undefined;
                }
            }
        });

        // Find descendants of all visible units
        const childrenMap = new Map<string | null, OrganizationalUnit[]>();
        orgUnits.forEach(unit => {
            const parentKey = unit.parent || null;
            if (!childrenMap.has(parentKey)) {
                childrenMap.set(parentKey, []);
            }
            childrenMap.get(parentKey)!.push(unit);
        });

        const unitsToScanForChildren = [...visibleUnitIds];
        unitsToScanForChildren.forEach(unitId => {
            const unit = unitIdMap.get(unitId);
            if (!unit) return;

            const findDescendants = (parentTitle: string) => {
                const children = childrenMap.get(parentTitle) || [];
                children.forEach(child => {
                    if (!visibleUnitIds.has(child.id)) {
                        visibleUnitIds.add(child.id);
                        findDescendants(child.title);
                    }
                });
            };
            findDescendants(unit.title);
        });
        
        const filteredUnits = orgUnits.filter(unit => visibleUnitIds.has(unit.id));
        return buildTree(filteredUnits);

    }, [orgUnits, searchTerm, personMap]);

    if (loading) {
        return <div className="text-center p-10">در حال بارگذاری...</div>;
    }

    return (
        <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-semibold">ساختار سازمانی</h2>
                <div className="flex items-center space-x-2">
                     <input
                        type="text"
                        placeholder="جستجو در عنوان، کد یا مسئول..."
                        className="p-2 border border-gray-300 rounded-md text-sm w-64"
                        value={searchTerm}
                        onChange={e => setSearchTerm(e.target.value)}
                    />
                    <button onClick={() => handleOpenModal(null)} className="bg-blue-500 text-white px-4 py-2 rounded-md hover:bg-blue-600 transition-colors">
                        افزودن واحد جدید
                    </button>
                </div>
            </div>
            <div className="overflow-x-auto border rounded-lg">
                <table className="w-full text-sm text-right">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="p-3 font-semibold">عنوان</th>
                            <th className="p-3 font-semibold">کد</th>
                            <th className="p-3 font-semibold">مسئول</th>
                            <th className="p-3 font-semibold">عملیات</th>
                        </tr>
                    </thead>
                    <tbody>
                        {flattenedUnits.map(({ unit, depth }) => {
                            const hasChildren = parentTitles.has(unit.title);
                            return (
                                <tr key={unit.id} className="border-b hover:bg-gray-50">
                                    <td className="p-3" style={{ paddingRight: `${depth * 24 + 12}px` }}>
                                        {depth > 0 && <span className="mr-2 text-gray-400">└─</span>}
                                        {unit.title}
                                    </td>
                                    <td className="p-3">{unit.code}</td>
                                    <td className="p-3">{personMap.get(unit.managerId) || 'نامشخص'}</td>
                                    <td className="p-3">
                                        <div className="flex space-x-2">
                                            <button onClick={() => handleOpenModal(unit)} className="text-blue-600 hover:text-blue-800" title="ویرایش">
                                                <PencilIcon />
                                            </button>
                                            <button 
                                                onClick={() => handleDelete(unit.id)} 
                                                className={`transition-colors ${hasChildren ? 'text-gray-300 cursor-not-allowed' : 'text-red-600 hover:text-red-800'}`}
                                                disabled={hasChildren}
                                                title={hasChildren ? 'این واحد دارای زیرمجموعه است و قابل حذف نیست' : 'حذف'}
                                            >
                                                <TrashIcon />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            );
                        })}
                         {flattenedUnits.length === 0 && !loading && (
                            <tr>
                                <td colSpan={4} className="text-center p-4 text-gray-500">
                                    هیچ نتیجه‌ای یافت نشد.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {isModalOpen && currentUnit && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
                    <div className="bg-white p-8 rounded-lg shadow-xl w-full max-w-md">
                        <h3 className="text-xl font-bold mb-6">{currentUnit.id ? 'ویرایش واحد سازمانی' : 'افزودن واحد جدید'}</h3>
                        <form onSubmit={(e) => { e.preventDefault(); handleSave(); }}>
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">عنوان واحد</label>
                                    <input type="text" value={currentUnit.title || ''} onChange={e => setCurrentUnit({ ...currentUnit, title: e.target.value })} className="w-full p-2 border border-gray-300 rounded-md" required />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">کد واحد</label>
                                    <input type="text" value={currentUnit.code || ''} onChange={e => setCurrentUnit({ ...currentUnit, code: e.target.value })} className="w-full p-2 border border-gray-300 rounded-md" required />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">مسئول</label>
                                    <div className="relative" ref={managerInputRef}>
                                        <input
                                            type="text"
                                            value={managerSearch}
                                            onChange={handleManagerChange}
                                            onFocus={() => {
                                                if (managerSearch.length >= 2) setIsManagerDropdownOpen(true);
                                            }}
                                            placeholder="برای جستجو حداقل ۲ حرف وارد کنید"
                                            className="w-full p-2 border border-gray-300 rounded-md"
                                            required
                                            autoComplete="off"
                                        />
                                        {isManagerDropdownOpen && (
                                            <ul className="absolute z-10 w-full bg-white border border-gray-300 rounded-md mt-1 max-h-40 overflow-y-auto shadow-lg">
                                                {filteredPersons.length > 0 ? filteredPersons.map(person => (
                                                    <li
                                                        key={person.id}
                                                        className="p-2 cursor-pointer hover:bg-gray-100"
                                                        onClick={() => handleSelectManager(person)}
                                                    >
                                                        {person.fullName}
                                                    </li>
                                                )) : <li className="p-2 text-gray-500">موردی یافت نشد.</li>}
                                            </ul>
                                        )}
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">واحد بالادستی (والد)</label>
                                    <select value={currentUnit.parent || ''} onChange={e => setCurrentUnit({ ...currentUnit, parent: e.target.value || null })} className="w-full p-2 border border-gray-300 rounded-md bg-white">
                                        <option value="">-- اصلی (بدون والد) --</option>
                                        {orgUnits.filter(u => u.id !== currentUnit.id).map(u => (
                                            <option key={u.id} value={u.title}>{u.title}</option>
                                        ))}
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

export default OrganizationalStructure;