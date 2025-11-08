import React from 'react';
import { Result, Button } from 'antd';

interface PettyCashManagementProps {
  currentUser: any;
}

const PettyCashManagement: React.FC<PettyCashManagementProps> = ({ currentUser }) => {
  return (
    <div className="p-6">
      <Result
        status="info"
        title="این صفحه در حال ساخت است"
        subTitle="بخش مدیریت تنخواه بگیران هنوز تکمیل نشده است. به زودی در دسترس خواهد بود."
        extra={
          <Button type="primary" onClick={() => window.history.back()}>
            بازگشت
          </Button>
        }
      />
    </div>
  );
};

export default PettyCashManagement;