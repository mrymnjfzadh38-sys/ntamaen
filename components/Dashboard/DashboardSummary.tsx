import React from 'react';

interface DashboardSummaryProps {
  summary: {
    myPendingTasks: number;
    myRecentSubmissions: number;
    totalPending: number;
    totalApprovedThisMonth: number;
  };
  isLoading: boolean;
  onPendingClick: () => void;
  onSubmissionsClick: () => void;
  onTotalPendingClick: () => void;
  isError?: boolean;
}

const StatCard: React.FC<{ 
    title: string; 
    value: string | number; 
    icon: React.ReactNode; 
    onClick?: () => void;
    color: 'purple' | 'blue' | 'yellow' | 'green';
}> = ({ title, value, icon, onClick, color }) => {
    const colorClasses = {
        purple: { bg: 'bg-purple-100', text: 'text-purple-600', border: 'border-purple-500' },
        blue:    { bg: 'bg-blue-100',    text: 'text-blue-600',    border: 'border-blue-500' },
        yellow:  { bg: 'bg-yellow-100',  text: 'text-yellow-600',  border: 'border-yellow-500' },
        green:   { bg: 'bg-green-100',   text: 'text-green-600',   border: 'border-green-500' },
    };
    const currentColors = colorClasses[color];
    
    const Wrapper = onClick ? 'button' : 'div';
    
    return (
        <Wrapper
            onClick={onClick}
            className={\`bg-white rounded-lg shadow-sm border text-right transition-all hover:shadow-md hover:border-transparent hover:ring-2 \${currentColors.border}\`}
        >
            <div className="p-5">
                <div className="flex items-start justify-between">
                    <div className={\`\${currentColors.bg} \${currentColors.text} rounded-full p-3\`}>{icon}</div>
                    <div className="text-left">
                        <p className="text-3xl font-bold text-gray-800">{value}</p>
                        <p className="text-sm text-gray-500 mt-1">{title}</p>
                    </div>
                </div>
            </div>
        </Wrapper>
    );
};

const DashboardSummary: React.FC<DashboardSummaryProps> = ({ 
    summary, 
    isLoading, 
    onPendingClick, 
    onSubmissionsClick, 
    onTotalPendingClick, 
    isError 
}) => {
    if (isLoading) {
        return (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 animate-pulse">
                {[...Array(4)].map((_, i) => (
                    <div key={i} className="bg-gray-200 h-32 rounded-lg" />
                ))}
            </div>
        );
    }

    if (isError) {
        return (
            <div className="text-center p-8 bg-red-50 text-red-700 rounded-lg border border-red-200">
                <h3 className="font-semibold">خطا در بارگذاری خلاصه وضعیت</h3>
                <p className="text-sm mt-2">ممکن است ارتباط با سرور برقرار نباشد. لطفاً دوباره تلاش کنید.</p>
            </div>
        );
    }

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <StatCard 
                title="کارهای منتظر اقدام من" 
                value={summary.myPendingTasks} 
                icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>}
                color="purple"
                onClick={onPendingClick}
            />
            <StatCard 
                title="درخواست‌های اخیر من" 
                value={summary.myRecentSubmissions}
                icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>}
                color="blue"
                onClick={onSubmissionsClick}
            />
            <StatCard 
                title="کل درخواست‌های در جریان" 
                value={summary.totalPending}
                icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                </svg>}
                color="yellow"
                onClick={onTotalPendingClick}
            />
            <StatCard 
                title="مبلغ تایید شده این ماه" 
                value={new Intl.NumberFormat('fa-IR').format(summary.totalApprovedThisMonth)}
                icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>}
                color="green"
            />
        </div>
    );
};

export default DashboardSummary;