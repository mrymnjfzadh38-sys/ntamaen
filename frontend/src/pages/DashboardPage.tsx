import React, { useEffect, useState } from 'react';
import DashboardSummary from '../components/Dashboard/DashboardSummary';
import RequestDetailsModal from '../components/RequestDetailsModal';
import { useNavigate } from 'react-router-dom';

interface DashboardData {
    myPendingTasks: number;
    myRecentSubmissions: number;
    totalPending: number;
    totalApprovedThisMonth: number;
}

const DashboardPage: React.FC = () => {
    const [summaryData, setSummaryData] = useState<DashboardData | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isError, setIsError] = useState(false);
    const [showRequestDetails, setShowRequestDetails] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                setIsLoading(true);
                setIsError(false);
                
                // TODO: Replace with actual API call
                const response = await fetch('/api/dashboard/summary');
                const data = await response.json();
                
                setSummaryData(data);
            } catch (error) {
                console.error('Error fetching dashboard data:', error);
                setIsError(true);
            } finally {
                setIsLoading(false);
            }
        };

        fetchDashboardData();
    }, []);

    const handlePendingClick = () => {
        navigate('/requests/pending');
    };

    const handleSubmissionsClick = () => {
        navigate('/requests/my-submissions');
    };

    const handleTotalPendingClick = () => {
        navigate('/requests/all');
    };

    return (
        <div className="container mx-auto px-4 py-8">
            <header className="mb-8">
                <h1 className="text-2xl font-bold text-gray-800">داشبورد مدیریت</h1>
                <p className="text-gray-600 mt-2">خلاصه وضعیت و آخرین درخواست‌ها</p>
            </header>

            <DashboardSummary 
                summary={summaryData || {
                    myPendingTasks: 0,
                    myRecentSubmissions: 0,
                    totalPending: 0,
                    totalApprovedThisMonth: 0
                }}
                isLoading={isLoading}
                isError={isError}
                onPendingClick={handlePendingClick}
                onSubmissionsClick={handleSubmissionsClick}
                onTotalPendingClick={handleTotalPendingClick}
            />

            {/* Additional dashboard sections can be added here */}
            
            {showRequestDetails && (
                <RequestDetailsModal 
                    onClose={() => setShowRequestDetails(false)}
                    requestId="123" // Replace with actual request ID
                />
            )}
        </div>
    );
};

export default DashboardPage;