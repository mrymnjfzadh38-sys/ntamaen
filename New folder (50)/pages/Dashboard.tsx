import React, { useState, useEffect, useMemo } from 'react';
import { getRequests, deleteRequest, getConsultations } from '../services/requestService';
import { RequestStatus, Request, SystemUser, Page, RequestDetails, ComposeLetterPayload, CurrencyAmount } from '../types';
import { PlusIcon, TrashIcon, ExclamationTriangleIcon, ChatBubbleLeftEllipsisIcon } from '../components/Icons';
import RequestDetailsModal from '../components/RequestDetailsModal';

interface DashboardCardProps {
  title: string;
  value: string | number;
  unit: string;
  icon: React.ReactNode;
  color: string;
  onClick?: () => void;
  active?: boolean;
}

const DashboardCard: React.FC<DashboardCardProps> = ({ title, value, unit, icon, color, onClick, active }) => (
  <div 
    className={`bg-white p-5 rounded-xl shadow-sm border flex items-center justify-between transition-all duration-200 ${onClick ? 'cursor-pointer hover:shadow-lg hover:-translate-y-1' : ''} ${active ? 'ring-2 ring-indigo-500 border-indigo-500' : 'border-slate-200'}`}
    onClick={onClick}
  >
    <div>
      <p className="text-slate-500 font-medium text-sm">{title}</p>
      <p className="text-2xl font-bold text-slate-800 mt-1">
        {value} <span className="text-base font-medium text-slate-600">{unit}</span>
      </p>
    </div>
    <div className={`p-3 rounded-full ${color}`}>
      {icon}
    </div>
  </div>
);

const statusStyles: Record<RequestStatus, string> = {
  [RequestStatus.InProgress]: 'bg-blue-100 text-blue-700',
  [RequestStatus.Pending]: 'bg-yellow-100 text-yellow-700',
  [RequestStatus.Rejected]: 'bg-red-100 text-red-700',
  [RequestStatus.Completed]: 'bg-green-100 text-green-700',
};

const StatusBadge: React.FC<{ status: RequestStatus }> = ({ status }) => (
  <span className={`px-2.5 py-1 text-xs font-semibold rounded-full ${statusStyles[status]}`}>
    {status}
  </span>
);

interface DashboardProps {
  setCurrentPage: (page: Page) => void;
  onEditRequest: (request: RequestDetails) => void;
  currentUser: SystemUser;
  onSendToAutomation: (payload: ComposeLetterPayload) => void;
}

type FilterType = 'my_turn' | 'my_requests' | 'in_progress' | 'all';

const Dashboard: React.FC<DashboardProps> = ({ setCurrentPage, onEditRequest, currentUser, onSendToAutomation }) => {
  const [requests, setRequests] = useState<Request[]>([]);
  const [consultations, setConsultations] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedRequestId, setSelectedRequestId] = useState<string | null>(null);
  const [activeFilter, setActiveFilter] = useState<FilterType>('all');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [requestsData, consultationsData] = await Promise.all([getRequests(), getConsultations()]);
        
        // Sort by most recent activity
        requestsData.sort((a, b) => new Date(b.lastModified).getTime() - new Date(a.lastModified).getTime());
        
        setRequests(requestsData);
        setConsultations(consultationsData.filter(c => c.toUserId === currentUser.id && c.status === 'pending').map(c => c.requestId));
      } catch (error) {
        console.error("Failed to fetch data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [currentUser.id]);

  const handleDeleteRequest = async (requestId: string, requestSubject: string) => {
    if (window.confirm(`آیا از حذف درخواست "${requestSubject}" با شماره "${requestId}" اطمینان دارید؟ این عمل قابل بازگشت نیست.`)) {
      try {
        const updatedRequests = await deleteRequest(requestId);
        setRequests(updatedRequests);
      } catch (error) {
        console.error("Failed to delete request:", error);
        alert("خطا در حذف درخواست.");
      }
    }
  };

  const myTurnCount = useMemo(() => {
    const turnRequests = requests.filter(req => req.currentStepOwnerId === currentUser.id && (req.status === RequestStatus.InProgress || req.status === RequestStatus.Pending || req.status === RequestStatus.Rejected)).map(r => r.id);
    const uniqueIds = new Set([...turnRequests, ...consultations]);
    return uniqueIds.size;
  }, [requests, currentUser.id, consultations]);

  const myRequestsCount = useMemo(() => requests.filter(req => req.originalApplicantId === currentUser.id).length, [requests, currentUser.id]);
  const inProgressCount = useMemo(() => requests.filter(req => req.status === RequestStatus.InProgress || req.status === RequestStatus.Pending).length, [requests]);
  const approvedThisMonthAmount = useMemo(() => {
      try {
        const parts = new Intl.DateTimeFormat('fa-IR-u-nu-latn', { year: 'numeric', month: '2-digit' }).format(new Date()).split('/');
        const currentJalaliYear = parts[0];
        const currentJalaliMonth = parts[1];
        const prefix = `${currentJalaliYear}/${currentJalaliMonth}`;

        return requests
            .filter(req => req.status === RequestStatus.Completed && req.date.startsWith(prefix))
            .reduce((sum, req) => sum + req.amount.rial, 0);
      } catch (e) {
        return 0;
      }
  }, [requests]);

  const filteredRequests = useMemo(() => {
    switch (activeFilter) {
      case 'my_turn':
        const turnRequestIds = new Set(requests.filter(req => req.currentStepOwnerId === currentUser.id && (req.status === RequestStatus.InProgress || req.status === RequestStatus.Pending || req.status === RequestStatus.Rejected)).map(r => r.id));
        consultations.forEach(reqId => turnRequestIds.add(reqId));
        return requests.filter(req => turnRequestIds.has(req.id));
      case 'my_requests':
        return requests.filter(req => req.originalApplicantId === currentUser.id);
      case 'in_progress':
        return requests.filter(req => req.status === RequestStatus.InProgress || req.status === RequestStatus.Pending);
      case 'all':
      default:
        return requests;
    }
  }, [requests, activeFilter, currentUser.id, consultations]);
  
  const handleFilterClick = (filter: FilterType) => {
    setActiveFilter(prev => prev === filter ? 'all' : filter);
  };

  const renderAmount = (amount: CurrencyAmount) => {
    const hasOtherCurrencies = amount.usd > 0 || amount.eur > 0;
    const tooltipText = [];
    if (amount.usd > 0) tooltipText.push(`+ ${amount.usd.toLocaleString()} USD`);
    if (amount.eur > 0) tooltipText.push(`+ ${amount.eur.toLocaleString()} EUR`);
    
    return (
      <div className="flex items-center">
        <span>{amount.rial.toLocaleString()}</span>
        {hasOtherCurrencies && (
          <span className="text-blue-500 font-bold ml-1 cursor-pointer" title={tooltipText.join('\n')}>*</span>
        )}
      </div>
    );
  };


  if (loading) {
    return <div className="text-center p-10">در حال بارگذاری...</div>;
  }

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <DashboardCard
          title="کارهای منتظر اقدام من"
          value={myTurnCount}
          unit="مورد"
          icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
          color="bg-indigo-100"
          onClick={() => handleFilterClick('my_turn')}
          active={activeFilter === 'my_turn'}
        />
        <DashboardCard
          title="درخواست های اخیر من"
          value={myRequestsCount}
          unit="مورد"
          icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-sky-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>}
          color="bg-sky-100"
          onClick={() => handleFilterClick('my_requests')}
          active={activeFilter === 'my_requests'}
        />
        <DashboardCard
          title="کار درخواست های در جریان"
          value={inProgressCount}
          unit="مورد"
          icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-amber-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M12 14l9-5-9-5-9 5 9 5z" /><path d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-5.998 12.078 12.078 0 01.665-6.479L12 14z" /><path strokeLinecap="round" strokeWidth={2} d="M12 14l9-5-9-5-9 5 9 5zm0 0l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-5.998 12.078 12.078 0 01.665-6.479L12 14zm-4 6v-7.5l4-2.222 4 2.222V20" /></svg>}
          color="bg-amber-100"
          onClick={() => handleFilterClick('in_progress')}
          active={activeFilter === 'in_progress'}
        />
         <DashboardCard
          title="مبلغ تایید شده این ماه"
          value={approvedThisMonthAmount.toLocaleString()}
          unit="ریال"
          icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" /></svg>}
          color="bg-emerald-100"
          onClick={() => setCurrentPage('REPORTS')}
        />
      </div>

      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
        <div className="flex justify-between items-center mb-5">
          <h2 className="text-lg font-bold text-slate-800">
             {activeFilter === 'my_turn' ? 'کارهای منتظر اقدام من' :
             activeFilter === 'my_requests' ? 'درخواست های اخیر من' :
             activeFilter === 'in_progress' ? 'کار درخواست های در جریان' : 'کارتابل درخواست‌ها'}
          </h2>
          <button 
            className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors flex items-center font-semibold text-sm"
            onClick={() => setCurrentPage('NEW_REQUEST')}
          >
            <PlusIcon className="w-5 h-5 ml-2" />
            ثبت درخواست جدید
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-right">
            <thead className="bg-slate-50 text-xs text-slate-500 uppercase tracking-wider">
              <tr>
                <th className="p-3 font-semibold">#</th>
                <th className="p-3 font-semibold">شماره</th>
                <th className="p-3 font-semibold">موضوع</th>
                <th className="p-3 font-semibold">درخواست‌کننده</th>
                <th className="p-3 font-semibold">مبلغ (ریال)</th>
                <th className="p-3 font-semibold">تاریخ ثبت</th>
                <th className="p-3 font-semibold">تاریخ سررسید</th>
                <th className="p-3 font-semibold">وضعیت</th>
                <th className="p-3 font-semibold">عملیات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {filteredRequests.map((req, index) => (
                <tr key={req.id} className="hover:bg-slate-50 transition-colors">
                  <td className="p-4">{index + 1}</td>
                  <td className="p-4 font-mono text-xs">{req.id}</td>
                  <td className="p-4 font-medium flex items-center">
                    {req.status === RequestStatus.Rejected && req.currentStepOwnerId === currentUser.id && (
                        <span title="رد شده و به شما ارجاع داده شده">
                            <ExclamationTriangleIcon className="w-4 h-4 text-red-500 ml-2" />
                        </span>
                    )}
                    {consultations.includes(req.id) && (
                        <span className="ml-2 px-2 py-0.5 text-xs font-semibold rounded-full bg-sky-100 text-sky-700 flex items-center">
                            <ChatBubbleLeftEllipsisIcon className="w-3 h-3 ml-1" />
                            نظرخواهی
                        </span>
                    )}
                    {req.isConsultation && !consultations.includes(req.id) && (
                        <span title="نظرخواهی ارسال شده">
                            <ChatBubbleLeftEllipsisIcon className="w-4 h-4 text-gray-400 ml-2" />
                        </span>
                    )}
                    {req.subject}
                  </td>
                  <td className="p-4">{req.applicant}</td>
                  <td className="p-4">{renderAmount(req.amount)}</td>
                  <td className="p-4">{req.date}</td>
                  <td className="p-4">{req.deadline || '---'}</td>
                  <td className="p-4"><StatusBadge status={req.status} /></td>
                  <td className="p-4">
                    <div className="flex items-center space-x-3 space-x-reverse">
                      <button onClick={() => setSelectedRequestId(req.id)} className="text-indigo-600 hover:text-indigo-800 font-semibold text-xs">مشاهده</button>
                      <button onClick={() => handleDeleteRequest(req.id, req.subject)} className="text-red-600 hover:text-red-800" title="حذف">
                          <TrashIcon className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredRequests.length === 0 && (
                <tr>
                  <td colSpan={9} className="text-center p-8 text-slate-500">
                    {activeFilter === 'all' ? 'هیچ درخواستی یافت نشد.' : 'هیچ درخواستی با این فیلتر یافت نشد.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {selectedRequestId && (
        <RequestDetailsModal 
          requestId={selectedRequestId} 
          onClose={() => setSelectedRequestId(null)} 
          currentUser={currentUser}
          onEditRequest={onEditRequest}
          onSendToAutomation={onSendToAutomation}
        />
      )}
    </div>
  );
};

export default Dashboard;