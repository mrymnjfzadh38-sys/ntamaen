import React from 'react';
import { Result, Button } from 'antd';

interface WorkflowsProps {
  category?: 'purchase' | 'petty_cash' | 'contract' | 'payroll';
}

const Workflows: React.FC<WorkflowsProps> = ({ category }) => {
  const getCategoryTitle = () => {
    switch (category) {
      case 'purchase': return 'گردش کار: فرایندهای تامین و خرید';
      case 'petty_cash': return 'گردش کار: فرایندهای تنخواه';
      case 'contract': return 'گردش کار: فرایندهای قرارداد';
      case 'payroll': return 'گردش کار: فرایندهای حقوق و مزایا';
      default: return 'مدیریت گردش‌های کاری';
    }
  };

  return (
    <div className="p-6">
      <Result
        status="info"
        title="این صفحه در حال ساخت است"
        subTitle={`بخش ${getCategoryTitle()} هنوز تکمیل نشده است. به زودی در دسترس خواهد بود.`}
        extra={
          <Button type="primary" onClick={() => window.history.back()}>
            بازگشت
          </Button>
        }
      />
    </div>
  );
};

export default Workflows;