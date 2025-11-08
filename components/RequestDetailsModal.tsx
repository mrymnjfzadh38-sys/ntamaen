import React, { useEffect, useState } from 'react';

interface RequestDetailsModalProps {
    requestId: string;
    onClose: () => void;
}

interface RequestDetails {
    id: string;
    title: string;
    description: string;
    status: string;
    submittedBy: string;
    submittedAt: string;
    currentStep: number;
    totalSteps: number;
    amount?: number;
    comments: Array<{
        id: string;
        author: string;
        text: string;
        timestamp: string;
    }>;
}

const RequestDetailsModal: React.FC<RequestDetailsModalProps> = ({ requestId, onClose }) => {
    const [details, setDetails] = useState<RequestDetails | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchDetails = async () => {
            try {
                setIsLoading(true);
                // TODO: Replace with actual API call
                const response = await fetch(`/api/requests/${requestId}`);
                const data = await response.json();
                setDetails(data);
                setError(null);
            } catch (err) {
                setError('خطا در دریافت اطلاعات درخواست');
                console.error('Error fetching request details:', err);
            } finally {
                setIsLoading(false);
            }
        };

        fetchDetails();
    }, [requestId]);

    if (isLoading) {
        return (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center">
                <div className="bg-white p-6 rounded-lg shadow-xl w-full max-w-2xl">
                    <div className="animate-pulse space-y-4">
                        <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                        <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                        <div className="h-32 bg-gray-200 rounded"></div>
                    </div>
                </div>
            </div>
        );
    }

    if (error || !details) {
        return (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center">
                <div className="bg-white p-6 rounded-lg shadow-xl w-full max-w-2xl">
                    <div className="text-center text-red-600">
                        <p className="text-lg font-semibold">{error || 'خطای ناشناخته'}</p>
                        <button
                            onClick={onClose}
                            className="mt-4 px-4 py-2 bg-gray-200 hover:bg-gray-300 rounded-md transition-colors"
                        >
                            بستن
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center overflow-y-auto">
            <div className="bg-white p-6 rounded-lg shadow-xl w-full max-w-2xl m-4">
                <div className="flex justify-between items-start mb-4">
                    <h2 className="text-xl font-semibold text-gray-800">{details.title}</h2>
                    <button
                        onClick={onClose}
                        className="text-gray-500 hover:text-gray-700"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                <div className="space-y-4">
                    {/* Status and Progress */}
                    <div className="bg-gray-50 p-4 rounded-lg">
                        <div className="flex justify-between mb-2">
                            <span className="text-gray-600">وضعیت:</span>
                            <span className="font-medium text-blue-600">{details.status}</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2.5">
                            <div 
                                className="bg-blue-600 h-2.5 rounded-full transition-all duration-500"
                                style={{ width: `${(details.currentStep / details.totalSteps) * 100}%` }}
                            ></div>
                        </div>
                        <div className="text-sm text-gray-500 mt-1 text-left">
                            {details.currentStep} از {details.totalSteps}
                        </div>
                    </div>

                    {/* Request Details */}
                    <div className="space-y-2">
                        <p className="text-gray-600">{details.description}</p>
                        {details.amount && (
                            <p className="text-gray-800">
                                <span className="font-medium">مبلغ: </span>
                                {new Intl.NumberFormat('fa-IR').format(details.amount)} ریال
                            </p>
                        )}
                        <p className="text-sm text-gray-500">
                            ثبت شده توسط {details.submittedBy} در تاریخ {details.submittedAt}
                        </p>
                    </div>

                    {/* Comments Section */}
                    {details.comments.length > 0 && (
                        <div className="mt-6">
                            <h3 className="text-lg font-medium mb-3">نظرات</h3>
                            <div className="space-y-3">
                                {details.comments.map(comment => (
                                    <div key={comment.id} className="bg-gray-50 p-3 rounded-lg">
                                        <div className="flex justify-between mb-1">
                                            <span className="font-medium">{comment.author}</span>
                                            <span className="text-sm text-gray-500">{comment.timestamp}</span>
                                        </div>
                                        <p className="text-gray-700">{comment.text}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                <div className="mt-6 flex justify-end space-x-3">
                    <button
                        onClick={onClose}
                        className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md transition-colors"
                    >
                        بستن
                    </button>
                </div>
            </div>
        </div>
    );
};

export default RequestDetailsModal;
