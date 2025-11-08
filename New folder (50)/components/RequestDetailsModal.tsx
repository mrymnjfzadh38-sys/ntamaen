import React, { useState, useEffect, useMemo } from 'react';
import { getRequestDetails, approveRequestStep, rejectRequest, askForConsultation, answerConsultation } from '../services/requestService';
import { getSystemUsers } from '../services/identityService';
import { RequestStatus, type RequestDetails as RequestDetailsType, type WorkflowStepState, SystemUser, ComposeLetterPayload, Consultation, Rejection } from '../types';
import { ChatBubbleLeftEllipsisIcon, PaperAirplaneIcon } from './Icons';
import { timeAgo } from '../utils/time';

interface RequestDetailsModalProps {
    requestId: string;
    onClose: () => void;
    currentUser: SystemUser;
    onEditRequest: (request: RequestDetailsType) => void;
    onSendToAutomation: (payload: ComposeLetterPayload) => void;
}

const Stepper: React.FC<{ steps: WorkflowStepState[] }> = ({ steps }) => (
    <div className="flex items-center justify-center my-6">
        {steps.map((step, index) => (
            <React.Fragment key={index}>
                <div className="flex flex-col items-center text-center w-24">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white font-bold ${
                        step.status === 'completed' ? 'bg-indigo-600' :
                        step.status === 'current' ? 'bg-indigo-600 ring-4 ring-indigo-200' : 'bg-gray-300'
                    }`}>
                        {step.status === 'completed' ? (
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                            </svg>
                        ) : index + 1}
                    </div>
                    <p className={`mt-2 text-xs font-semibold ${step.status !== 'pending' ? 'text-gray-800' : 'text-gray-500'}`}>{step.name}</p>
                </div>
                {index < steps.length - 1 && (
                    <div className={`flex-1 h-0.5 mx-2 ${step.status === 'completed' ? 'bg-indigo-600' : 'bg-gray-300'}`}></div>
                )}
            </React.Fragment>
        ))}
    </div>
);

const DetailItem: React.FC<{ label: string; value: string | number | undefined }> = ({ label, value }) => (
    <div>
        <p className="text-xs text-gray-500">{label}</p>
        <p className="font-semibold text-sm">{value || '---'}</p>
    </div>
);

type HistoryItem = {
    type: 'rejection' | 'consultation_question' | 'consultation_answer';
    date: Date;
    data: Rejection | (Consultation & {fromUserName: string, toUserName: string});
}

const RequestDetailsModal: React.FC<RequestDetailsModalProps> = ({ requestId, onClose, currentUser, onEditRequest, onSendToAutomation }) => {
    const [details, setDetails] = useState<RequestDetailsType | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [isActing, setIsActing] = useState(false);
    
    const [rejectionModal, setRejectionModal] = useState({ isOpen: false, reason: '' });
    const [consultationModal, setConsultationModal] = useState({ isOpen: false, question: '', selectedUsers: [] as number[], userSearch: '' });
    const [answerModal, setAnswerModal] = useState({ isOpen: false, answer: '', consultationId: null as number | null });
    const [viewMode, setViewMode] = useState<'details' | 'history'>('details');
    
    const [allUsers, setAllUsers] = useState<SystemUser[]>([]);

    useEffect(() => {
        const fetchDetails = async () => {
            setLoading(true);
            try {
                const [data, usersData] = await Promise.all([getRequestDetails(requestId), getSystemUsers()]);
                setDetails(data);
                setAllUsers(usersData.filter(u => u.id !== currentUser.id)); // Exclude self
            } catch (err) {
                setError("خطا در بارگذاری جزئیات درخواست.");
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchDetails();
    }, [requestId, currentUser.id]);

    const handleAction = async (action: () => Promise<RequestDetailsType>) => {
        setIsActing(true);
        try {
            const updatedDetails = await action();
            setDetails(updatedDetails);
            return true;
        } catch (err) {
            setError(`خطا در انجام عملیات: ${(err as Error).message}`);
            console.error(err);
            return false;
        } finally {
            setIsActing(false);
        }
    };
    
    const handleApprove = () => handleAction(() => approveRequestStep(details!.id));
    
    const handleConfirmRejection = async () => {
        if (!rejectionModal.reason.trim()) { alert('لطفا دلیل رد درخواست را وارد کنید.'); return; }
        const success = await handleAction(() => rejectRequest(details!.id, rejectionModal.reason));
        if (success) setRejectionModal({ isOpen: false, reason: '' });
    };

    const handleConfirmConsultation = async () => {
        if (!consultationModal.question.trim() || consultationModal.selectedUsers.length === 0) { alert('لطفا سوال و حداقل یک کاربر را انتخاب کنید.'); return; }
        const success = await handleAction(() => askForConsultation(details!.id, consultationModal.selectedUsers, consultationModal.question));
        if (success) setConsultationModal({ isOpen: false, question: '', selectedUsers: [], userSearch: '' });
    };

    const handleConfirmAnswer = async () => {
        if (!answerModal.answer.trim() || !answerModal.consultationId) { alert('لطفا پاسخ خود را وارد کنید.'); return; }
        const success = await handleAction(() => answerConsultation(answerModal.consultationId!, answerModal.answer));
        if (success) setAnswerModal({ isOpen: false, answer: '', consultationId: null });
    };
    
    const handleSendToAutomationClick = () => {
        if (!details) return;
        onSendToAutomation({
            initialSubject: `ارجاع جهت اطلاع: درخواست #${details.id} (${details.subject})`
        });
        onClose();
    };

    const isCurrentUserOwner = details && (details.currentStepOwnerId === currentUser.id);
    const isCurrentUserApplicantOfRejected = details && details.status === RequestStatus.Rejected && details.originalApplicantId === currentUser.id;
    const consultationForCurrentUser = details?.consultations?.find(c => c.toUserId === currentUser.id && c.status === 'pending');

    const filteredUsers = allUsers.filter(u => u.fullName.toLowerCase().includes(consultationModal.userSearch.toLowerCase()));
    
     const historyItems = useMemo((): HistoryItem[] => {
        if (!details) return [];
        const items: HistoryItem[] = [];
        (details.rejectionHistory || []).forEach(r => {
            items.push({ type: 'rejection', date: new Date(r.date), data: r });
        });
        (details.consultations || []).forEach(c => {
            items.push({ type: 'consultation_question', date: new Date(c.questionDate), data: c });
            if (c.answer && c.answerDate) {
                 items.push({ type: 'consultation_answer', date: new Date(c.answerDate), data: c });
            }
        });
        return items.sort((a, b) => b.date.getTime() - a.date.getTime());
    }, [details]);
    
    const renderHistoryView = () => (
        <div className="space-y-4">
            {historyItems.length === 0 ? (
                <p className="text-center text-gray-500 p-4">هیچ نظر یا تاریخچه‌ای برای این درخواست ثبت نشده است.</p>
            ) : (
                historyItems.map((item, index) => {
                    if (item.type === 'rejection') {
                        const rejection = item.data as Rejection;
                        return (
                            <div key={`hist-${index}`} className="p-3 bg-red-50 border-r-4 border-red-400 rounded">
                                <p className="font-semibold text-sm text-red-800">رد شده در مرحله "{rejection.stepName}" توسط {rejection.rejectedBy}</p>
                                <p className="text-xs text-gray-500">{timeAgo(rejection.date)}</p>
                                <p className="text-sm text-gray-700 mt-1">علت: {rejection.reason}</p>
                            </div>
                        )
                    }
                    if (item.type === 'consultation_question') {
                         const consultation = item.data as Consultation & {fromUserName: string, toUserName: string};
                         return (
                            <div key={`hist-${index}`} className="p-3 bg-blue-50 border-r-4 border-blue-400 rounded">
                                <p className="font-semibold text-sm text-blue-800">نظرخواهی از {consultation.toUserName} توسط {consultation.fromUserName}</p>
                                <p className="text-xs text-gray-500">{timeAgo(consultation.questionDate)}</p>
                                <p className="text-sm text-gray-700 mt-1">سوال: {consultation.question}</p>
                            </div>
                         )
                    }
                     if (item.type === 'consultation_answer') {
                         const consultation = item.data as Consultation & {fromUserName: string, toUserName: string};
                         return (
                            <div key={`hist-${index}`} className="p-3 bg-green-50 border-r-4 border-green-400 rounded">
                                <p className="font-semibold text-sm text-green-800">پاسخ از {consultation.toUserName}</p>
                                <p className="text-xs text-gray-500">{timeAgo(consultation.answerDate!)}</p>
                                <p className="text-sm text-gray-700 mt-1">پاسخ: {consultation.answer}</p>
                            </div>
                         )
                    }
                    return null;
                })
            )}
        </div>
    );

    return (
        <div 
            className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 p-4" 
            onClick={onClose}
            aria-modal="true"
            role="dialog"
        >
            <div 
                className="bg-gray-50 rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] flex flex-col"
                onClick={e => e.stopPropagation()}
            >
                <header className="flex justify-between items-center p-4 border-b bg-white rounded-t-lg">
                    <h2 className="text-lg font-bold text-gray-800">جزئیات درخواست #{requestId}</h2>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-700 text-2xl font-bold">&times;</button>
                </header>
                
                <main className="flex-1 overflow-y-auto p-6">
                    {loading && <div className="text-center p-10">در حال بارگذاری...</div>}
                    {error && <div className="text-center p-10 text-red-500">{error}</div>}
                    {details && (
                        <div className="bg-white p-6 rounded-lg shadow-sm border">
                            {viewMode === 'details' ? (
                                <>
                                    {details.status !== RequestStatus.Rejected && <Stepper steps={details.workflow?.steps || []} />}

                                    <div className="bg-slate-50 p-4 rounded-lg grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6 text-sm mb-6 border">
                                       <DetailItem label="عنوان درخواست" value={details.subject} />
                                       <DetailItem label="درخواست کننده" value={details.applicant} />
                                       <DetailItem label="واحد درخواست کننده" value={details.requestingUnit} />
                                       <DetailItem label="شماره" value={details.id} />
                                       <DetailItem label="منبع اعتبار" value={details.creditSource} />
                                       <DetailItem label="مبلغ کل" value={`${details.amount.rial.toLocaleString()} ریال`} />
                                    </div>

                                    <h3 className="font-bold mb-2 text-gray-700">فاکتورها</h3>
                                    {(details.invoices || []).map(invoice => (
                                        <div key={invoice.id} className="border rounded-lg mb-4">
                                             <p className="font-semibold text-sm p-3 border-b bg-slate-50">فاکتور #{invoice.invoiceNumber}</p>
                                             <div className="p-3">
                                                 <table className="w-full text-sm text-right">
                                                    <thead className="text-xs text-gray-500">
                                                        <tr>
                                                            <th className="p-2 font-medium text-right">شرح</th>
                                                            <th className="p-2 font-medium text-center">تعداد</th>
                                                            <th className="p-2 font-medium text-right">قیمت واحد</th>
                                                            <th className="p-2 font-medium text-right">قیمت کل</th>
                                                        </tr>
                                                    </thead>
                                                    <tbody>
                                                        {invoice.items.map(item => (
                                                            <tr key={item.id} className="border-b last:border-0">
                                                                <td className="p-2">{item.description}</td>
                                                                <td className="p-2 text-center">{item.quantity}</td>
                                                                <td className="p-2">{item.unitPrice.toLocaleString()}</td>
                                                                <td className="p-2">{(item.quantity * item.unitPrice).toLocaleString()}</td>
                                                            </tr>
                                                        ))}
                                                    </tbody>
                                                </table>
                                             </div>
                                        </div>
                                    ))}
                                    
                                    {consultationForCurrentUser && (
                                        <div className="my-6 p-4 bg-indigo-50 border-r-4 border-indigo-500 rounded-md shadow-sm">
                                            <h3 className="font-bold text-indigo-800 flex items-center">
                                                <ChatBubbleLeftEllipsisIcon className="w-5 h-5 ml-2" />
                                                نظرخواهی از شما
                                            </h3>
                                            <p className="text-sm text-gray-700 mt-2">
                                                <span className="font-semibold">{consultationForCurrentUser.fromUserName} پرسیده است:</span>
                                            </p>
                                            <blockquote className="mt-1 mr-4 border-r-2 border-gray-300 pr-3 text-gray-600 italic">
                                                {consultationForCurrentUser.question}
                                            </blockquote>
                                        </div>
                                    )}

                                     <div className="border-t pt-4 mt-6">
                                        <h3 className="font-bold mb-3 text-gray-700">آخرین وضعیت</h3>
                                        {(details.rejectionHistory || []).length > 0 && (
                                            <div className="mb-3 p-3 bg-red-50 border-r-4 border-red-400 rounded">
                                                <p className="font-semibold text-sm text-red-800">رد شده در مرحله "{details.rejectionHistory[0].stepName}" توسط {details.rejectionHistory[0].rejectedBy}</p>
                                                <p className="text-sm text-gray-700 mt-1">علت: {details.rejectionHistory[0].reason}</p>
                                            </div>
                                        )}
                                        <div className="flex items-center">
                                            <div className={`w-3 h-3 rounded-full ring-4 ${
                                                details.status === RequestStatus.Completed ? 'bg-green-500 ring-green-100' :
                                                details.status === RequestStatus.Rejected ? 'bg-red-500 ring-red-100' :
                                                'bg-indigo-500 ring-indigo-100'
                                            }`}></div>
                                            <div className="mr-4">
                                                <p className="font-semibold text-sm text-gray-800">{details.status === RequestStatus.Rejected ? 'عودت داده شده به درخواست کننده' : details.workflow?.steps.find(s=>s.status === 'current')?.name || 'وضعیت فعلی'}</p>
                                                <p className="text-xs text-gray-500">
                                                    {details.status === RequestStatus.InProgress ? "در حال انجام" :
                                                     details.status === RequestStatus.Completed ? "تکمیل شده" :
                                                     details.status === RequestStatus.Rejected ? "نیاز به بازبینی توسط شما" : "در انتظار"}
                                                </p>
                                                <p className="text-xs text-gray-500 mt-1">در انتظار اقدام: {details.status === RequestStatus.Rejected ? details.applicant : details.workflow?.currentActionBy}</p>
                                            </div>
                                        </div>
                                    </div>
                                </>
                            ) : (
                                renderHistoryView()
                            )}
                        </div>
                    )}
                </main>

                {(isCurrentUserOwner || isCurrentUserApplicantOfRejected || consultationForCurrentUser) && (
                    <footer className="p-4 bg-white border-t flex justify-between items-center rounded-b-lg">
                        <div>
                            <span className="font-semibold text-sm">اقدام شما:</span>
                        </div>
                        {isCurrentUserApplicantOfRejected ? (
                             <div className="flex flex-wrap gap-2 justify-end">
                                <button onClick={() => onEditRequest(details!)} className="px-4 py-2 text-sm rounded-md bg-green-600 text-white hover:bg-green-700">
                                    ویرایش و ارسال مجدد
                                </button>
                            </div>
                        ) : consultationForCurrentUser ? (
                            <div className="flex flex-wrap gap-2 justify-end">
                                <button onClick={() => setAnswerModal({ isOpen: true, answer: '', consultationId: consultationForCurrentUser.id })} className="px-4 py-2 text-sm rounded-md bg-indigo-600 text-white hover:bg-indigo-700">ثبت پاسخ نظرخواهی</button>
                            </div>
                        ) : (
                            <div className="flex flex-wrap gap-2 justify-end">
                                <button onClick={() => setRejectionModal(prev => ({...prev, isOpen: true}))} disabled={isActing} className="px-4 py-2 text-sm rounded-md bg-red-600 text-white hover:bg-red-700 disabled:bg-gray-400">رد درخواست</button>
                                <button onClick={() => setConsultationModal(prev => ({...prev, isOpen: true}))} disabled={isActing} className="px-4 py-2 text-sm rounded-md bg-indigo-600 text-white hover:bg-indigo-700 disabled:bg-gray-400">ارجاع جهت نظرخواهی</button>
                                <button onClick={handleSendToAutomationClick} disabled={isActing} className="px-4 py-2 text-sm rounded-md bg-slate-500 text-white hover:bg-slate-600 disabled:bg-gray-400 flex items-center" title="ارسال مشخصات این درخواست به اتوماسیون اداری جهت ایجاد نامه">
                                    <PaperAirplaneIcon className="w-4 h-4 ml-2 -rotate-45" />
                                    ارسال به اتوماسیون
                                </button>
                                <button onClick={() => setViewMode(prev => prev === 'details' ? 'history' : 'details')} disabled={isActing} className="px-4 py-2 text-sm rounded-md bg-gray-200 text-gray-800 hover:bg-gray-300 disabled:bg-gray-400">
                                    {viewMode === 'details' ? 'مشاهده نظرات و تاریخچه' : 'بازگشت به جزئیات'}
                                </button>
                                <button onClick={handleApprove} disabled={isActing} className="px-4 py-2 text-sm rounded-md bg-green-600 text-white hover:bg-green-700 disabled:bg-gray-400 w-48">
                                    {isActing ? 'در حال پردازش...' : 'تایید و ارسال به مرحله بعد'}
                                </button>
                            </div>
                        )}
                    </footer>
                )}
            </div>
            
            {rejectionModal.isOpen && (
                 <div className="fixed inset-0 bg-black bg-opacity-60 flex justify-center items-center z-[60]" onClick={() => setRejectionModal(prev => ({...prev, isOpen: false}))}>
                    <div className="bg-white p-6 rounded-lg shadow-xl w-full max-w-lg" onClick={e => e.stopPropagation()}>
                        <h3 className="text-lg font-bold mb-4">رد درخواست</h3>
                        <p className="text-sm mb-4">لطفا دلیل رد این درخواست را به طور شفاف وارد نمایید. این دلیل به اطلاع درخواست‌کننده خواهد رسید.</p>
                        <textarea value={rejectionModal.reason} onChange={(e) => setRejectionModal(prev => ({...prev, reason: e.target.value}))} rows={4} className="w-full p-2 border border-gray-300 rounded-md" placeholder="دلیل رد درخواست..."></textarea>
                        <div className="mt-6 flex justify-end space-x-3 space-x-reverse">
                            <button onClick={() => setRejectionModal({isOpen: false, reason: ''})} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300">انصراف</button>
                            <button onClick={handleConfirmRejection} disabled={isActing} className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 disabled:bg-gray-400">
                                {isActing ? 'در حال ثبت...' : 'ثبت دلیل و رد درخواست'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
             {consultationModal.isOpen && (
                 <div className="fixed inset-0 bg-black bg-opacity-60 flex justify-center items-center z-[60]" onClick={() => setConsultationModal({ isOpen: false, question: '', selectedUsers: [], userSearch: '' })}>
                    <div className="bg-white p-6 rounded-lg shadow-xl w-full max-w-2xl" onClick={e => e.stopPropagation()}>
                        <h3 className="text-lg font-bold mb-4">ارجاع جهت نظرخواهی</h3>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">سوال شما</label>
                            <textarea value={consultationModal.question} onChange={(e) => setConsultationModal(p => ({...p, question: e.target.value}))} rows={3} className="w-full p-2 border border-gray-300 rounded-md" placeholder="سوال خود را از کارشناسان بپرسید..."></textarea>
                        </div>
                        <div className="mt-4">
                            <label className="block text-sm font-medium text-gray-700 mb-1">ارسال برای (می‌توانید چند نفر را انتخاب کنید)</label>
                            <input type="text" placeholder="جستجوی نام کاربر..." value={consultationModal.userSearch} onChange={e => setConsultationModal(p => ({...p, userSearch: e.target.value}))} className="w-full p-2 border border-gray-300 rounded-md mb-2" />
                             <div className="max-h-40 overflow-y-auto border rounded-md p-2 space-y-1">
                                {filteredUsers.map(user => (
                                    <div key={user.id} className="flex items-center">
                                        <input
                                            id={`user-${user.id}`}
                                            type="checkbox"
                                            checked={consultationModal.selectedUsers.includes(user.id)}
                                            onChange={() => {
                                                setConsultationModal(p => ({
                                                    ...p,
                                                    selectedUsers: p.selectedUsers.includes(user.id) ? p.selectedUsers.filter(id => id !== user.id) : [...p.selectedUsers, user.id]
                                                }));
                                            }}
                                            className="h-4 w-4"
                                        />
                                        <label htmlFor={`user-${user.id}`} className="mr-2 text-sm text-gray-900">{user.fullName}</label>
                                    </div>
                                ))}
                            </div>
                        </div>
                        <div className="mt-6 flex justify-end space-x-3 space-x-reverse">
                            <button onClick={() => setConsultationModal({ isOpen: false, question: '', selectedUsers: [], userSearch: '' })} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300">انصراف</button>
                            <button onClick={handleConfirmConsultation} disabled={isActing} className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 disabled:bg-gray-400">
                                {isActing ? 'در حال ارسال...' : 'ارسال نظرخواهی'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
            {answerModal.isOpen && (
                 <div className="fixed inset-0 bg-black bg-opacity-60 flex justify-center items-center z-[60]" onClick={() => setAnswerModal({ isOpen: false, answer: '', consultationId: null })}>
                    <div className="bg-white p-6 rounded-lg shadow-xl w-full max-w-lg" onClick={e => e.stopPropagation()}>
                        <h3 className="text-lg font-bold mb-4">ثبت پاسخ نظرخواهی</h3>
                        <p className="text-sm mb-4">لطفا پاسخ خود را برای سوال مطرح شده وارد نمایید.</p>
                        <textarea value={answerModal.answer} onChange={(e) => setAnswerModal(prev => ({...prev, answer: e.target.value}))} rows={4} className="w-full p-2 border border-gray-300 rounded-md" placeholder="پاسخ شما..."></textarea>
                        <div className="mt-6 flex justify-end space-x-3 space-x-reverse">
                            <button onClick={() => setAnswerModal({isOpen: false, answer: '', consultationId: null})} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300">انصراف</button>
                            <button onClick={handleConfirmAnswer} disabled={isActing} className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 disabled:bg-gray-400">
                                {isActing ? 'در حال ثبت...' : 'ثبت پاسخ'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default RequestDetailsModal;