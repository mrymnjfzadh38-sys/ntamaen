import React from 'react';
import { Result, Button } from 'antd';

const BankAccounts: React.FC = () => {
  return (
    <div className="p-6">
      <Result
        status="info"
        title="این صفحه در حال ساخت است"
        subTitle="بخش مدیریت شماره حساب‌ها هنوز تکمیل نشده است. به زودی در دسترس خواهد بود."
        extra={
          <Button type="primary" onClick={() => window.history.back()}>
            بازگشت
          </Button>
        }
      />
    </div>
  );
};

export default BankAccounts;