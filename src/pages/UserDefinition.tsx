import React from 'react';
import { Result, Button } from 'antd';

interface UserDefinitionProps {
  setCurrentPage: (page: any) => void;
}

const UserDefinition: React.FC<UserDefinitionProps> = ({ setCurrentPage }) => {
  return (
    <div className="p-6">
      <Result
        status="info"
        title="این صفحه در حال ساخت است"
        subTitle="این بخش هنوز تکمیل نشده است. به زودی در دسترس خواهد بود."
        extra={
          <Button type="primary" onClick={() => setCurrentPage('DASHBOARD')}>
            بازگشت به داشبورد
          </Button>
        }
      />
    </div>
  );
};

export default UserDefinition;