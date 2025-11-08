import React, { useEffect, useState } from 'react';
import { Table, Button, Space, Tag, Tooltip } from 'antd';
import type { ColumnsType } from 'antd/es/table';

interface SupplyRequest {
    id: string;
    title: string;
    requestDate: string;
    status: 'pending' | 'approved' | 'rejected' | 'in_process';
    requester: string;
    amount: number;
    priority: 'high' | 'medium' | 'low';
    currentStep: number;
    totalSteps: number;
}

interface SupplyRequestsListProps {
    onViewDetails: (requestId: string) => void;
    onEditRequest: (requestId: string) => void;
}

const statusColors = {
    pending: 'gold',
    approved: 'green',
    rejected: 'red',
    in_process: 'blue'
};

const priorityColors = {
    high: 'red',
    medium: 'orange',
    low: 'green'
};

const statusLabels = {
    pending: 'در انتظار بررسی',
    approved: 'تایید شده',
    rejected: 'رد شده',
    in_process: 'در حال بررسی'
};

const priorityLabels = {
    high: 'فوری',
    medium: 'متوسط',
    low: 'عادی'
};

const SupplyRequestsList: React.FC<SupplyRequestsListProps> = ({
    onViewDetails,
    onEditRequest
}) => {
    const [data, setData] = useState<SupplyRequest[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    
    useEffect(() => {
        const fetchRequests = async () => {
            try {
                setLoading(true);
                // TODO: Replace with actual API call
                const response = await fetch('/api/requests');
                const result = await response.json();
                setData(result);
                setError(null);
            } catch (err) {
                console.error('Error fetching requests:', err);
                setError('خطا در دریافت لیست درخواست‌ها');
            } finally {
                setLoading(false);
            }
        };

        fetchRequests();
    }, []);

    const columns: ColumnsType<SupplyRequest> = [
        {
            title: 'عنوان درخواست',
            dataIndex: 'title',
            key: 'title',
            render: (text: string) => <span className="font-medium">{text}</span>
        },
        {
            title: 'تاریخ درخواست',
            dataIndex: 'requestDate',
            key: 'requestDate',
            render: (date: string) => (
                <span className="text-gray-600">{date}</span>
            )
        },
        {
            title: 'درخواست‌کننده',
            dataIndex: 'requester',
            key: 'requester'
        },
        {
            title: 'مبلغ (ریال)',
            dataIndex: 'amount',
            key: 'amount',
            render: (amount: number) => (
                <span className="font-medium">
                    {new Intl.NumberFormat('fa-IR').format(amount)}
                </span>
            )
        },
        {
            title: 'اولویت',
            dataIndex: 'priority',
            key: 'priority',
            render: (priority: keyof typeof priorityColors) => (
                <Tag color={priorityColors[priority]}>
                    {priorityLabels[priority]}
                </Tag>
            )
        },
        {
            title: 'وضعیت',
            dataIndex: 'status',
            key: 'status',
            render: (status: keyof typeof statusColors) => (
                <Tag color={statusColors[status]}>
                    {statusLabels[status]}
                </Tag>
            )
        },
        {
            title: 'پیشرفت',
            key: 'progress',
            render: (_, record) => (
                <Tooltip title={`${record.currentStep} از ${record.totalSteps}`}>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                            className="bg-blue-600 h-2 rounded-full transition-all duration-500"
                            style={{ width: `${(record.currentStep / record.totalSteps) * 100}%` }}
                        />
                    </div>
                </Tooltip>
            )
        },
        {
            title: 'عملیات',
            key: 'action',
            render: (_, record) => (
                <Space size="middle">
                    <Button
                        type="link"
                        onClick={() => onViewDetails(record.id)}
                    >
                        مشاهده جزئیات
                    </Button>
                    <Button
                        type="link"
                        onClick={() => onEditRequest(record.id)}
                    >
                        ویرایش
                    </Button>
                </Space>
            )
        }
    ];

    if (error) {
        return (
            <div className="text-center p-8 bg-red-50 text-red-700 rounded-lg border border-red-200">
                <h3 className="font-semibold">خطا</h3>
                <p className="text-sm mt-2">{error}</p>
            </div>
        );
    }

    return (
        <div className="bg-white rounded-lg shadow">
            <Table
                columns={columns}
                dataSource={data}
                loading={loading}
                rowKey="id"
                pagination={{
                    defaultPageSize: 10,
                    showSizeChanger: true,
                    showTotal: (total) => `مجموع: ${total} درخواست`,
                    pageSizeOptions: ['10', '20', '50']
                }}
                scroll={{ x: true }}
            />
        </div>
    );
};

export default SupplyRequestsList;