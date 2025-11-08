
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { getSystemUsers, getRoles, defineSystemUser } from '../services/identityService';
import { SystemUser, Role, Page } from '../types';
import { ChevronUpDownIcon, UsersIcon } from '../components/Icons';

interface UserDefinitionProps {
    setCurrentPage: (page: Page) => void;
}

const InputField: React.FC<{label: string, name: string, type?: string, value: string, onChange: (e: any) => void, required?: boolean}> = ({label, ...props}) => (
    <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
        <input {...props} className="w-full p-2 border border-gray-300 rounded-md" />
    </div>
);

const RadioOption: React.FC<{name: string, value: string, checked: boolean, onChange: (e: any) => void, label: string}> = (props) => (
    <div className="flex items-center">
        <input type="radio" {...props} className="h-4 w-4 text-indigo-600 border-gray-300 focus:ring-indigo-500" />
        <label htmlFor={props.value} className="mr-2 block text-sm text-gray-900">{props.label}</label>
    </div>
);
const CheckboxOption: React.FC<{label: string, checked: boolean, onChange: (e: any) => void}> = ({label, ...props}) => (
    <div className="flex items-center">
        <input type="checkbox" {...props} className="h-4 w-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500" />
        <label className="mr-2 text-sm text-gray-900">{label}</label>
    </div>
);

const UserDefinition: React.FC<UserDefinitionProps> = ({ setCurrentPage }) => {
    const [step, setStep] = useState(1);
    const [allUsers, setAllUsers] = useState<SystemUser[]>([]);
    const [roles, setRoles] = useState<Role[]>([]);
    const [loading, setLoading] = useState(true);
    
    const [selectedUser, setSelectedUser] = useState<SystemUser | null>(null);
    const [isUserModalOpen, setIsUserModalOpen] = useState(false);
    const [userSearchTerm, setUserSearchTerm] = useState('');
    
    const [formData, setFormData] = useState({
        username: '',
        password: '',
        confirmPassword: '',
        status: 'active' as 'active' | 'inactive',
        forcePasswordChange: true,
        passwordNeverExpires: false,
        description: '',
        roleId: 0,
    });
    
    const usersWithoutCredentials = useMemo(() => allUsers.filter(u => u.username === null), [allUsers]);
    const filteredUsers = useMemo(() => 
        usersWithoutCredentials.filter(u => u.fullName.toLowerCase().includes(userSearchTerm.toLowerCase())),
        [usersWithoutCredentials, userSearchTerm]
    );

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            try {
                const [usersData, rolesData] = await Promise.all([getSystemUsers(), getRoles()]);
                setAllUsers(usersData);
                setRoles(rolesData);
            } catch (error) {
                console.error("Failed to load data", error);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    const handleSelectUser = (user: SystemUser) => {
        setSelectedUser(user);
        setFormData(prev => ({ ...prev, roleId: user.roleId }));
        setIsUserModalOpen(false);
    };

    const handleNextStep = () => {
        if (!selectedUser) {
            alert('لطفا ابتدا یک شخص را انتخاب کنید.');
            return;
        }
        if (!formData.username || !formData.password) {
             alert('شناسه کاربری و گذرواژه الزامی است.');
            return;
        }
        if (formData.password !== formData.confirmPassword) {
            alert('گذرواژه و تکرار آن مطابقت ندارند.');
            return;
        }
        setStep(2);
    };
    
    const handleFinalSubmit = async () => {
        if (!selectedUser) return;
        setLoading(true);
        try {
            const dataToSubmit = {
                username: formData.username,
                password: formData.password,
                status: formData.status,
                forcePasswordChange: formData.forcePasswordChange,
                passwordNeverExpires: formData.passwordNeverExpires,
                description: formData.description,
                roleId: formData.roleId
            };
            await defineSystemUser(selectedUser.id, dataToSubmit);
            alert(`کاربر "${formData.username}" با موفقیت تعریف شد.`);
            setCurrentPage('DASHBOARD');
        } catch (error: any) {
            console.error("Failed to define user", error);
            alert(`خطا: ${error.message}`);
        } finally {
            setLoading(false);
        }
    };

    if (loading && allUsers.length === 0) {
        return <div className="text-center p-10">در حال بارگذاری...</div>;
    }

    return (
        <div className="max-w-4xl mx-auto bg-white p-8 rounded-2xl shadow-lg border border-gray-200">
            <h1 className="text-2xl font-bold text-gray-800 mb-2">تعریف کاربر جدید</h1>
            <p className="text-sm text-gray-500 mb-6">برای تعریف کاربر جدید، ابتدا شخص مورد نظر را از لیست انتخاب کرده و سپس اطلاعات کاربری را تکمیل نمایید.</p>
            
            {/* Stepper */}
            <div className="flex items-center mb-8">
                <div className={`flex items-center ${step >= 1 ? 'text-indigo-600' : 'text-gray-500'}`}>
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold border-2 ${step >= 1 ? 'bg-indigo-600 text-white border-indigo-600' : 'border-gray-300'}`}>1</div>
                    <span className="mr-2 font-semibold">اطلاعات کاربری</span>
                </div>
                <div className={`flex-1 h-0.5 mx-4 ${step > 1 ? 'bg-indigo-600' : 'bg-gray-300'}`}></div>
                <div className={`flex items-center ${step >= 2 ? 'text-indigo-600' : 'text-gray-500'}`}>
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold border-2 ${step >= 2 ? 'bg-indigo-600 text-white border-indigo-600' : 'border-gray-300'}`}>2</div>
                    <span className="mr-2 font-semibold">تخصیص نقش</span>
                </div>
            </div>

            {step === 1 && (
                <div className="space-y-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">نام شخص*</label>
                        <div className="flex items-center space-x-2 space-x-reverse">
                            <input type="text" readOnly value={selectedUser?.fullName || ''} className="w-full p-2 border border-gray-300 rounded-md bg-gray-100" placeholder="شخصی انتخاب نشده است" />
                            <button type="button" onClick={() => setIsUserModalOpen(true)} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300 whitespace-nowrap">انتخاب</button>
                        </div>
                    </div>
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <InputField label="شناسه کاربری*" name="username" value={formData.username} onChange={e => setFormData({...formData, username: e.target.value})} required />
                        <div></div>
                        <InputField label="گذرواژه*" name="password" type="password" value={formData.password} onChange={e => setFormData({...formData, password: e.target.value})} required />
                        <InputField label="تکرار گذرواژه*" name="confirmPassword" type="password" value={formData.confirmPassword} onChange={e => setFormData({...formData, confirmPassword: e.target.value})} required />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">وضعیت</label>
                        <div className="flex items-center space-x-4 space-x-reverse">
                             <RadioOption name="status" value="active" checked={formData.status === 'active'} onChange={e => setFormData({...formData, status: 'active'})} label="فعال" />
                             <RadioOption name="status" value="inactive" checked={formData.status === 'inactive'} onChange={e => setFormData({...formData, status: 'inactive'})} label="غیرفعال" />
                        </div>
                    </div>
                     <div className="space-y-3 pt-4 border-t">
                        <CheckboxOption label="تغییر گذرواژه در اولین ورود به سیستم" checked={formData.forcePasswordChange} onChange={e => setFormData({...formData, forcePasswordChange: e.target.checked})} />
                        <CheckboxOption label="عمر گذرواژه این کاربر بدون محدودیت باشد" checked={formData.passwordNeverExpires} onChange={e => setFormData({...formData, passwordNeverExpires: e.target.checked})} />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">توضیح</label>
                        <textarea value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} rows={3} className="w-full p-2 border border-gray-300 rounded-md"></textarea>
                    </div>
                    <div className="flex justify-end pt-4">
                        <button type="button" onClick={handleNextStep} className="px-6 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 font-semibold">بعدی</button>
                    </div>
                </div>
            )}

            {step === 2 && (
                 <div className="space-y-6">
                    <div>
                        <p className="text-gray-600"><span className="font-semibold">کاربر:</span> {selectedUser?.fullName}</p>
                        <p className="text-gray-600"><span className="font-semibold">شناسه کاربری:</span> {formData.username}</p>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">نقش کاربر</label>
                        <select value={formData.roleId} onChange={e => setFormData({...formData, roleId: Number(e.target.value)})} className="w-full p-2 border border-gray-300 rounded-md bg-white">
                            {roles.map(role => <option key={role.id} value={role.id}>{role.title}</option>)}
                        </select>
                    </div>
                     <div className="flex justify-between items-center pt-4">
                        <button type="button" onClick={() => setStep(1)} className="px-6 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300 font-semibold">قبلی</button>
                        <button type="button" onClick={handleFinalSubmit} disabled={loading} className="px-6 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 font-semibold disabled:bg-gray-400">
                            {loading ? 'در حال ثبت...' : 'تایید و ثبت نهایی'}
                        </button>
                    </div>
                 </div>
            )}
            
            {isUserModalOpen && (
                 <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-start pt-20 z-50">
                    <div className="bg-white p-6 rounded-lg shadow-xl w-full max-w-lg">
                        <h3 className="font-bold mb-4">انتخاب شخص</h3>
                        <input type="text" placeholder="جستجوی نام شخص..." value={userSearchTerm} onChange={e => setUserSearchTerm(e.target.value)} className="w-full p-2 border border-gray-300 rounded-md mb-4" />
                        <ul className="max-h-80 overflow-y-auto">
                            {filteredUsers.length > 0 ? filteredUsers.map(user => (
                                <li key={user.id} onClick={() => handleSelectUser(user)} className="p-3 hover:bg-gray-100 cursor-pointer rounded-md flex items-center justify-between">
                                    <span>{user.fullName}</span>
                                    <span className="text-xs text-gray-500">{user.nationalCode}</span>
                                </li>
                            )) : <p className="text-center text-gray-500 p-4">موردی یافت نشد یا همه کاربران دارای نام کاربری هستند.</p>}
                        </ul>
                         <div className="text-left mt-4">
                            <button onClick={() => setIsUserModalOpen(false)} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300">بستن</button>
                        </div>
                    </div>
                 </div>
            )}
        </div>
    );
};

export default UserDefinition;
