import React, { useState, useEffect } from 'react';
import { Card, Table, Button, Modal } from 'antd';
import { ClockCircleOutlined, FileOutlined, SyncOutlined, BankOutlined } from '@ant-design/icons';
import { RequestForm } from '../components/RequestForm';
import { requestService } from '../services/requestService';
import type { Request, RequestStatus } from '../types';

const Dashboard: React.FC = () => {
  const [requests, setRequests] = useState<Request[]>([]);
  const [stats, setStats] = useState({
    pendingCount: 0,
    recentCount: 0,
    inProgressCount: 0,
    monthlyApproved: 0
  });
  const [isModalVisible, setIsModalVisible] = useState(false);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      const data = await requestService.getDashboardData();
      setRequests(data.requests);
      setStats(data.stats);
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    }
  };

  const getStatusTag = (status: RequestStatus) => {
    const statusColors = {
      'در انتظار تایید': 'gold',
      'در حال بررسی': 'blue',
      'تایید نهایی': 'green',
      'رد شده': 'red'
    };
    return statusColors[status] || 'default';
  };

  const columns = [
    { title: '#', dataIndex: 'id', key: 'id' },
    { title: 'موضوع', dataIndex: 'subject', key: 'subject' },
    { title: 'درخواست‌کننده', dataIndex: 'requester', key: 'requester' },
    { 
      title: 'مبلغ (ریال)', 
      dataIndex: 'amount', 
      key: 'amount',
      render: (amount: number) => amount.toLocaleString('fa-IR') 
    },
    { 
      title: 'تاریخ ثبت', 
      dataIndex: 'createdAt', 
      key: 'createdAt',
      render: (date: string) => new Date(date).toLocaleDateString('fa-IR')
    },
    { 
      title: 'تاریخ سررسید', 
      dataIndex: 'dueDate', 
      key: 'dueDate',
      render: (date: string) => date ? new Date(date).toLocaleDateString('fa-IR') : '---'
    },
    { 
      title: 'وضعیت', 
      dataIndex: 'status', 
      key: 'status',
      render: (status: RequestStatus) => (
        <span className={`status-tag ${status.toLowerCase()}`}>{status}</span>
      )
    },
    {
      title: 'عملیات',
      key: 'actions',
      render: (_: any, record: Request) => (
        <Button type="link" onClick={() => handleViewRequest(record)}>
          مشاهده
        </Button>
      )
    }
  ];

  const handleViewRequest = (request: Request) => {
    // TODO: Implement view request details
  };

  const handleNewRequest = () => {
    setIsModalVisible(true);
  };

  const handleModalClose = () => {
    setIsModalVisible(false);
    loadDashboardData(); // Refresh data after new request
  };

  return (
    <div className="dashboard-container">
      <div className="stats-cards">
        <Card className="stat-card">
          <ClockCircleOutlined className="stat-icon" />
          <div className="stat-content">
            <h3>کارهای منتظر اقدام من</h3>
            <span className="stat-value">{stats.pendingCount} مورد</span>
          </div>
        </Card>
        <Card className="stat-card">
          <FileOutlined className="stat-icon" />
          <div className="stat-content">
            <h3>درخواست‌های اخیر من</h3>
            <span className="stat-value">{stats.recentCount} مورد</span>
          </div>
        </Card>
        <Card className="stat-card">
          <SyncOutlined className="stat-icon" />
          <div className="stat-content">
            <h3>کار‌درخواست‌های در جریان</h3>
            <span className="stat-value">{stats.inProgressCount} مورد</span>
          </div>
        </Card>
        <Card className="stat-card">
          <BankOutlined className="stat-icon" />
          <div className="stat-content">
            <h3>مبلغ تایید شده این ماه</h3>
            <span className="stat-value">{stats.monthlyApproved.toLocaleString('fa-IR')} ریال</span>
          </div>
        </Card>
      </div>

      <div className="requests-section">
        <div className="section-header">
          <h2>کارتابل درخواست‌ها</h2>
          <Button type="primary" onClick={handleNewRequest}>
            ثبت درخواست جدید
          </Button>
        </div>
        
        <Table 
          columns={columns} 
          dataSource={requests} 
          rowKey="id"
          pagination={{ 
            position: ['bottomLeft'],
            showTotal: (total) => `مجموع ${total} مورد`
          }}
        />
      </div>

      <Modal
        title="ثبت درخواست جدید"
        visible={isModalVisible}
        onCancel={handleModalClose}
        footer={null}
        width={800}
      >
        <RequestForm onClose={handleModalClose} />
      </Modal>

      <style jsx>{`
        .dashboard-container {
          padding: 24px;
        }
        .stats-cards {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 16px;
          margin-bottom: 24px;
        }
        .stat-card {
          display: flex;
          align-items: center;
        }
        .stat-icon {
          font-size: 24px;
          margin-left: 16px;
        }
        .stat-content {
          flex: 1;
        }
        .stat-content h3 {
          margin: 0;
          font-size: 14px;
          color: #666;
        }
        .stat-value {
          font-size: 20px;
          font-weight: bold;
          color: #1890ff;
        }
        .section-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 16px;
        }
        .status-tag {
          padding: 4px 8px;
          border-radius: 4px;
          font-size: 12px;
        }
        .status-tag.در-انتظار-تایید {
          background-color: #ffd666;
          color: #874d00;
        }
        .status-tag.در-حال-بررسی {
          background-color: #91caff;
          color: #003a8c;
        }
        .status-tag.تایید-نهایی {
          background-color: #b7eb8f;
          color: #135200;
        }
        .status-tag.رد-شده {
          background-color: #ffa39e;
          color: #820014;
        }
      `}</style>
    </div>
  );
};

export default Dashboard;
