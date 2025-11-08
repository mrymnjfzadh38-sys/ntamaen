import React from 'react';
import { Result, Button } from 'antd';

const AdvancedSearchReports: React.FC = () => {
  return (
    <div className="p-6">
      <Result
        status="info"
        title="این صفحه در حال ساخت است"
        subTitle="بخش گزارش‌ها و جستجوی پیشرفته هنوز تکمیل نشده است. به زودی در دسترس خواهد بود."
        extra={
          <Button type="primary" onClick={() => window.history.back()}>
            بازگشت
          </Button>
        }
      />
    </div>
  );
};

export default AdvancedSearchReports;