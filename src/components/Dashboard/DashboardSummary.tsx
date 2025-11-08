import React from 'react';
import { Card, Row, Col, Statistic, Progress } from 'antd';
import { ArrowUpOutlined, ArrowDownOutlined } from '@ant-design/icons';

interface DashboardSummaryProps {
  data?: {
    totalRequests: number;
    pendingRequests: number;
    approvedRequests: number;
    rejectedRequests: number;
    monthlyGrowth: number;
  };
}

const DashboardSummary: React.FC<DashboardSummaryProps> = ({ data }) => {
  const defaultData = {
    totalRequests: 156,
    pendingRequests: 23,
    approvedRequests: 118,
    rejectedRequests: 15,
    monthlyGrowth: 12.5
  };

  const stats = data || defaultData;
  const approvalRate = stats.totalRequests > 0 ? (stats.approvedRequests / stats.totalRequests) * 100 : 0;

  return (
    <div className="dashboard-summary">
      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="کل درخواست‌ها"
              value={stats.totalRequests}
              valueStyle={{ color: '#3f8600' }}
              prefix={<ArrowUpOutlined />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="در انتظار بررسی"
              value={stats.pendingRequests}
              valueStyle={{ color: '#cf1322' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="تأیید شده"
              value={stats.approvedRequests}
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="رد شده"
              value={stats.rejectedRequests}
              valueStyle={{ color: '#ff4d4f' }}
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: '16px' }}>
        <Col xs={24} lg={12}>
          <Card title="نرخ تأیید">
            <Progress
              percent={Math.round(approvalRate)}
              strokeColor={{
                '0%': '#108ee9',
                '100%': '#87d068',
              }}
            />
            <p style={{ marginTop: '8px', color: '#666' }}>
              {stats.approvedRequests} از {stats.totalRequests} درخواست تأیید شده‌اند
            </p>
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card title="رشد ماهانه">
            <Statistic
              value={stats.monthlyGrowth}
              precision={1}
              valueStyle={{ color: stats.monthlyGrowth >= 0 ? '#3f8600' : '#cf1322' }}
              prefix={stats.monthlyGrowth >= 0 ? <ArrowUpOutlined /> : <ArrowDownOutlined />}
              suffix="%"
            />
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default DashboardSummary;