
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { getOrgUnits, addOrgUnit, updateOrgUnit, deleteOrgUnit } from '../services/organizationService';
import { getSystemUsers } from '../services/identityService';
import { OrganizationalUnit, SystemUser } from '../types';
import { PencilIcon, TrashIcon } from '../components/Icons';

const OrganizationalStructure: React.FC = () => {
    const [orgUnits, setOrgUnits] = useState<OrganizationalUnit[]>([]);
    const [persons, setPersons] = useState<SystemUser[]>([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [currentUnit, setCurrentUnit] = useState<Partial<OrganizationalUnit> | null>(null);
    const [managerSearch, setManagerSearch] = useState('');
    const [filteredPersons, setFilteredPersons] = useState<SystemUser[]>([]);
    const [isManagerDropdownOpen, setIsManagerDropdownOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const managerInputRef = useRef<HTMLDivElement>(null);

    const personMap = useMemo(() => new Map(persons.map(p => [p.id, p.fullName])), [persons]);

    const fetchData = async () => {
        setLoading(true);
        try {
            const [orgData, personData] = await Promise.all([getOrgUnits(), getSystemUsers()]);
            setOrgUnits(orgData);
            setPersons(personData);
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
            if (managerInputRef.current && !managerInputRef.current.contains(event.target as Node)) {
                setIsManagerDropdownOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    const parentTitles = useMemo(() => {
        const parents = new Set<string>();
        orgUnits.forEach(unit => {
            if (unit.parent) {
                parents.add(unit.parent);
            }
        });
        return parents;
    }, [orgUnits]);

    const handleOpenModal = (unit: OrganizationalUnit | null) => {
        if (unit) {
            setCurrentUnit({ ...unit });
            setManagerSearch(personMap.get(unit.managerId) || '');
        } else {
            setCurrentUnit({ title: '', code: '', managerId: undefined, parent: null });
            setManagerSearch('');
        }
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setCurrentUnit(null);
        setManagerSearch('');
        setFilteredPersons([]);
        setIsManagerDropdownOpen(false);
    };

    const handleManagerChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const searchTerm = e.target.value;
        setManagerSearch(searchTerm);
        setCurrentUnit(prev => prev ? { ...prev, managerId: undefined } : null); // Clear managerId on search

        if (searchTerm.length >= 2) {
            const filtered = persons.filter(p =>
                p.fullName.toLowerCase().includes(searchTerm.toLowerCase())
            );
            setFilteredPersons(filtered);
            setIsManagerDropdownOpen(true);
        } else {
            setFilteredPersons([]);
            setIsManagerDropdownOpen(false);
        }
    };

    const handleSelectManager = (person: SystemUser) => {
        setCurrentUnit(prev => prev ? { ...prev, managerId: person.id } : null);
        setManagerSearch(person.fullName);
        setIsManagerDropdownOpen(false);
    };

    const handleSave = async () => {
        if (!currentUnit || !currentUnit.title || !currentUnit.code || !currentUnit.managerId) {
            alert('لطفا تمام فیلدها را تکمیل کنید.');
            return;
        }

        try {
            let updatedUnits;
            if (currentUnit.id) {
                updatedUnits = await updateOrgUnit(currentUnit as OrganizationalUnit);
            } else {
                const newUnitData: Omit<OrganizationalUnit, 'id'> = {
                    title: currentUnit.title,
                    code: currentUnit.code,
                    managerId: currentUnit.managerId,
                    parent: currentUnit.parent || null,
                };
                updatedUnits = await addOrgUnit(newUnitData);
            }
            setOrgUnits(updatedUnits);
            handleCloseModal();
        } catch (error: any) {
            console.error("Failed to save unit:", error);
            alert(`خطا در ذخیره سازی واحد: ${error.message}`);
        }
    };

    const handleDelete = async (unitId: string) => {
        const unitToDelete = orgUnits.find(u => u.id === unitId);
        if (!unitToDelete) return;

        const hasChildren = orgUnits.some(u => u.parent === unitToDelete.title);
        if (hasChildren) {
            alert('این واحد دارای زیرمجموعه است و قابل حذف نیست.');
            return;
        }

        if (window.confirm(`آیا از حذف واحد "${unitToDelete.title}" اطمینان دارید؟`)) {
            try {
                const updatedUnits = await deleteOrgUnit(unitId);
                setOrgUnits(updatedUnits);
            } catch (error: any) {
                console.error("Failed to delete unit:", error);
                alert(`خطا در حذف واحد: ${error.message}`);
            }
        }
    };
    
    const flattenedUnits = useMemo(() => {
        const buildTree = (units: OrganizationalUnit[]) => {
            const childrenMap = new Map<string | null, OrganizationalUnit[]>();
            units.forEach(unit => {
                const parentKey = unit.parent || null;
                if (!childrenMap.has(parentKey)) {
                    childrenMap.set(parentKey, []);
                }
                childrenMap.get(parentKey)!.push(unit);
            });

            const result: { unit: OrganizationalUnit, depth: number }[] = [];
            const traverse = (parentTitle: string | null, depth: number) => {
                const children = childrenMap.get(parentTitle) || [];
                children.sort((a, b) => a.title.localeCompare(b.title)).forEach(childUnit => {
                    result.push({ unit: childUnit, depth });
                    traverse(childUnit.title, depth + 1);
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