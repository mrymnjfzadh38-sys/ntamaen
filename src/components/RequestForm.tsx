import React from 'react';
import { Form, Input, Select, Button, Card } from 'antd';
import { useNavigate } from 'react-router-dom';

const { TextArea } = Input;
const { Option } = Select;

export const RequestForm: React.FC = () => {
  const navigate = useNavigate();
  const [form] = Form.useForm();

  const onFinish = (values: any) => {
    console.log('Form values:', values);
    // Handle form submission
  };

  return (
    <Card title="فرم درخواست جدید" className="request-form-card">
      <Form
        form={form}
        layout="vertical"
        onFinish={onFinish}
        className="request-form"
      >
        <Form.Item
          label="عنوان درخواست"
          name="title"
          rules={[{ required: true, message: 'لطفاً عنوان درخواست را وارد کنید' }]}
        >
          <Input placeholder="عنوان درخواست را وارد کنید" />
        </Form.Item>

        <Form.Item
          label="نوع درخواست"
          name="type"
          rules={[{ required: true, message: 'لطفاً نوع درخواست را انتخاب کنید' }]}
        >
          <Select placeholder="نوع درخواست را انتخاب کنید">
            <Option value="administrative">اداری</Option>
            <Option value="financial">مالی</Option>
            <Option value="technical">فنی</Option>
            <Option value="personnel">پرسنلی</Option>
          </Select>
        </Form.Item>

        <Form.Item
          label="توضیحات"
          name="description"
          rules={[{ required: true, message: 'لطفاً توضیحات را وارد کنید' }]}
        >
          <TextArea rows={4} placeholder="توضیحات درخواست را وارد کنید" />
        </Form.Item>

        <Form.Item
          label="اولویت"
          name="priority"
          rules={[{ required: true, message: 'لطفاً اولویت را انتخاب کنید' }]}
        >
          <Select placeholder="اولویت را انتخاب کنید">
            <Option value="low">کم</Option>
            <Option value="medium">متوسط</Option>
            <Option value="high">بالا</Option>
            <Option value="urgent">فوری</Option>
          </Select>
        </Form.Item>

        <Form.Item>
          <div style={{ display: 'flex', gap: '10px' }}>
            <Button type="primary" htmlType="submit">
              ارسال درخواست
            </Button>
            <Button onClick={() => navigate('/dashboard')}>
              بازگشت
            </Button>
          </div>
        </Form.Item>
      </Form>
    </Card>
  );
};