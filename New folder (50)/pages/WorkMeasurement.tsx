import React, { useState, useEffect, useMemo } from 'react';
import { getTasks } from '../services/workMeasurementService';
import { getSystemUsers } from '../services/identityService';
import { Task, TaskStatus, SystemUser } from '../types';

type ActiveTab = 'goals' | 'tasks' | 'reminders';

const statusStyles: Record<TaskStatus, { bg: string; text: string; bar: string }> = {
    [TaskStatus.Completed]: { bg: 'bg-green-100', text: 'text-green-800', bar: 'bg-green-500' },
    [TaskStatus.InProgress]: { bg: 'bg-yellow-100', text: 'text-yellow-800', bar: 'bg-yellow-500' },
    [TaskStatus.NotStarted]: { bg: 'bg-blue-100', text: 'text-blue-800', bar: 'bg-blue-400' },
    [TaskStatus.Blocked]: { bg: 'bg-red-100', text: 'text-red-800', bar: 'bg-red-500' },
};


const WorkMeasurement: React.FC = () => {
    const [activeTab, setActiveTab] = useState<ActiveTab>('goals');
    const [tasks, setTasks] = useState<Task[]>([]);
    const [users, setUsers] = useState<SystemUser[]>([]);
    const [loading, setLoading] = useState(true);
    
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState<TaskStatus | 'all'>('all');
    const [userFilter, setUserFilter] = useState<string>('all');

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            try {
                const [tasksData, usersData] = await Promise.all([getTasks(), getSystemUsers()]);
                setTasks(tasksData);
                setUsers(usersData);
            } catch (error) {
                console.error("Failed to fetch work measurement data:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    const filteredTasks = useMemo(() => {
        return tasks.filter(task => {
            const matchesSearch = task.title.toLowerCase().includes(searchTerm.toLowerCase());
            const matchesStatus = statusFilter === 'all' || task.status === statusFilter;
            const matchesUser = userFilter === 'all' || task.responsible === userFilter;
            return matchesSearch && matchesStatus && matchesUser;
        });
    }, [tasks, searchTerm, statusFilter, userFilter]);

    const renderGoalsDashboard = () => (
        <div className="space-y-6">
            <h2 className="text-xl font-bold text-center text-gray-700">نمایشنامه تحقق اهداف مرکز مالی</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {/* Column 1 */}
                <div className="space-y-4">
                    {['سازمان مالی', 'اطلاعات کارکنان مالی', 'وضعیت حساب‌ها', 'سامانه مالیاتی', 'اعتبارات هزینه‌ای', 'نمودار', 'اعتبارات درآمدی', 'نمودار'].map((item, index) => (
                         <div key={index} className="bg-white p-3 rounded-lg shadow-sm border border-gray-200 flex justify-between items-center cursor-pointer hover:shadow-md transition-shadow">
                            <span className="text-sm font-medium">{item}</span>
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
                        </div>
                    ))}
                </div>
                {/* Column 2 */}
                <div className="space-y-4">
                     {['کلاس‌های نهضت آکادمی', 'پیشگیری از جرائم مالی', 'نظارت از زیرمجموعه', 'انبارگردانی', 'امحاء اسناد مالی', 'قراردادها', 'بانک اطلاعاتی فروشگاه‌ها و نمایشگاه‌ها', 'بانک اطلاعاتی قوانین و مقررات'].map((item, index) => (
                         <div key={index} className="bg-white p-3 rounded-lg shadow-sm border border-gray-200 flex justify-between items-center cursor-pointer hover:shadow-md transition-shadow">
                            <span className="text-sm font-medium">{item}</span>
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
                        </div>
                    ))}
                </div>
                {/* Column 3 */}
                <div className="space-y-4">
                    {['گزارش نظارتی یا حسابرسی سال گذشته توسط ستاد ناجا', 'وضعیت بدهکاران و بستانکاران', 'دعاوی حقوقی (له/علیه)', 'کارکنان خرید، خدمت، متمرکز و غیر متمرکز', 'تسهیلات', 'اقدامات برجسته'].map((item, index) => (
                         <div key={index} className={`p-3 rounded-lg shadow-sm border flex justify-between items-center cursor-pointer hover:shadow-md transition-shadow ${item.includes('دعاوی') ? 'bg-blue-50 border-blue-300' : 'bg-white border-gray-200'}`}>
                            <span className="text-sm font-medium">{item}</span>
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
    
    const renderTasksList = () => (
        <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex flex-col md:flex-row justify-between items-center mb-4 gap-4">
                 <h2 className="text-lg font-semibold">لیست وظایف ابلاغ شده</h2>
                 <div className="flex flex-col md:flex-row items-center gap-2 w-full md:w-auto">
                    <input type="text" placeholder="جستجو در عناوین وظایف..." className="p-2 border border-gray-300 rounded-md text-sm w-full md:w-56" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
                    <select value={userFilter} onChange={e => setUserFilter(e.target.value)} className="p-2 border border-gray-300 rounded-md text-sm bg-white w-full md:w-auto">
                        <option value="all">همه کارکنان</option>
                        {users.map(user => <option key={user.id} value={user.fullName}>{user.fullName}</option>)}
                    </select>
                    <select value={statusFilter} onChange={e => setStatusFilter(e.target.value as any)} className="p-2 border border-gray-300 rounded-md text-sm bg-white w-full md:w-auto">
                        <option value="all">همه وضعیت‌ها</option>
                        {Object.values(TaskStatus).map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                    <button className="p-2 border border-gray-300 rounded-md text-sm bg-gray-50 hover:bg-gray-100 w-full md:w-auto">خروجی CSV</button>
                    <button className="bg-blue-500 text-white px-4 py-2 rounded-md hover:bg-blue-600 w-full md:w-auto">ایجاد وظیفه</button>
                 </div>
            </div>
            <div className="overflow-x-auto border rounded-lg">
                <table className="w-full text-sm text-right">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="p-3 font-semibold">عنوان وظیفه</th>
                            <th className="p-3 font-semibold">مسئول</th>
                            <th className="p-3 font-semibold w-48">وضعیت</th>
                            <th className="p-3 font-semibold">آخرین بروزرسانی</th>
                            <th className="p-3 font-semibold">مهلت انجام</th>
                        </tr>
                    </thead>
                    <tbody>
                        {loading ? (
                            <tr><td colSpan={5} className="text-center p-4">در حال بارگذاری...</td></tr>
                        ) : filteredTasks.length > 0 ? (
                            filteredTasks.map(task => (
                                <tr key={task.id} className="border-b hover:bg-gray-50">
                                    <td className="p-3 font-medium">{task.title}</td>
                                    <td className="p-3">{task.responsible}</td>
                                    <td className="p-3">
                                        <div className="flex items-center">
                                            <div className="w-full bg-gray-200 rounded-full h-2.5 mr-2">
                                                <div className={`${statusStyles[task.status].bar} h-2.5 rounded-full`} style={{ width: `${task.progress}%` }}></div>
                                            </div>
                                            <span className={`text-xs font-semibold whitespace-nowrap ${statusStyles[task.status].text}`}>
                                                {task.status} - {task.progress}%
                                            </span>
                                        </div>
                                    </td>
                                    <td className="p-3">{task.lastUpdate}</td>
                                    <td className="p-3">{task.deadline || '---'}</td>
                                </tr>
                            ))
                        ) : (
                             <tr><td colSpan={5} className="text-center p-4 text-gray-500">هیچ وظیفه‌ای یافت نشد.</td></tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
    
    const renderReminders = () => (
         <div className="bg-white p-6 rounded-lg shadow">
             <h2 className="text-xl font-bold text-center text-gray-700 mb-6">یادآورهای زمان‌بندی شده</h2>
              <div className="overflow-x-auto border rounded-lg">
                <table className="w-full text-sm text-right">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="p-3 font-semibold">فعالیت</th>
                            <th className="p-3 font-semibold">وظیفه والد</th>
                            <th className="p-3 font-semibold">مسئول</th>
                            <th className="p-3 font-semibold">قانون تکرار</th>
                             <th className="p-3 font-semibold">سررسید بعدی</th>
                            <th className="p-3 font-semibold">وضعیت</th>
                        </tr>
                    </thead>
                    <tbody>
                       <tr><td colSpan={6} className="text-center p-10 text-gray-500">هیچ فعالیت زمان‌بندی شده‌ای وجود ندارد.</td></tr>
                    </tbody>
                </table>
            </div>
         </div>
    );

    const renderContent = () => {
        switch(activeTab) {
            case 'goals': return renderGoalsDashboard();
            case 'tasks': return renderTasksList();
            case 'reminders': return renderReminders();
            default: return null;
        }
    }

    return (
        <div className="space-y-6">
            <div className="bg-white rounded-lg shadow-sm">
                <div className="border-b border-gray-200">
                    <nav className="-mb-px flex space-x-4 px-4" aria-label="Tabs">
                        <button onClick={() => setActiveTab('goals')} className={`${activeTab === 'goals' ? 'border-purple-500 text-purple-600' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'} whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm`}>
                            اهداف سازمانی
                        </button>
                         <button onClick={() => setActiveTab('tasks')} className={`${activeTab === 'tasks' ? 'border-purple-500 text-purple-600' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'} whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm`}>
                            لیست وظایف
                        </button>
                         <button onClick={() => setActiveTab('reminders')} className={`${activeTab === 'reminders' ? 'border-purple-500 text-purple-600' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'} whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm`}>
                            یادآورها
                        </button>
                    </nav>
                </div>
            </div>
            {renderContent()}
        </div>
    );
};

export default WorkMeasurement;