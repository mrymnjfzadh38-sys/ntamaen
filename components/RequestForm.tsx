import React, { useState } from 'react';
import { Form, Input, Select, InputNumber, Button, Space, Divider } from 'antd';
import { PlusOutlined, DeleteOutlined } from '@ant-design/icons';
import { requestService } from '../services/requestService';

const { Option } = Select;

interface RequestFormProps {
  onClose: () => void;
}

export const RequestForm: React.FC<RequestFormProps> = ({ onClose }) => {
  const [form] = Form.useForm();
  const [totalAmount, setTotalAmount] = useState(0);

  const handleSubmit = async (values: any) => {
    try {
      await requestService.createRequest(values);
      onClose();
    } catch (error) {
      console.error('Error creating request:', error);
    }
  };

  const calculateTotal = () => {
    const items = form.getFieldValue('items') || [];
    const total = items.reduce((sum: number, item: any) => {
      return sum + (Number(item.quantity || 0) * Number(item.unitPrice || 0));
    }, 0);
    setTotalAmount(total);
  };

  return (
    <Form
      form={form}
      layout="vertical"
      onFinish={handleSubmit}
      onValuesChange={calculateTotal}
    >
      <Form.Item
        name="requestType"
        label="نوع درخواست"
        rules={[{ required: true, message: 'نوع درخواست را انتخاب کنید' }]}
      >
        <Select placeholder="-- انتخاب کنید --">
          <Option value="purchase">خرید</Option>
          <Option value="payment">پرداخت</Option>
          <Option value="expense">هزینه</Option>
        </Select>
      </Form.Item>

      <Form.Item
        name="project"
        label="پروژه مرتبط"
        rules={[{ required: true, message: 'پروژه را انتخاب کنید' }]}
      >
        <Select
          showSearch
          placeholder="جستجو یا انتخاب کنید..."
          optionFilterProp="children"
        >
          <Option value="project1">پروژه 1</Option>
          <Option value="project2">پروژه 2</Option>
        </Select>
      </Form.Item>

      <Form.Item
        name="creditSource"
        label="منبع اعتبار"
        rules={[{ required: true, message: 'منبع اعتبار را وارد کنید' }]}
      >
        <Input placeholder="منبع اعتبار را وارد کنید" />
      </Form.Item>

      <Divider>فاکتور‌ها</Divider>

      <Form.List name="items">
        {(fields, { add, remove }) => (
          <>
            {fields.map((field, index) => (
              <Space key={field.key} align="baseline">
                <Form.Item
                  {...field}
                  name={[field.name, 'description']}
                  rules={[{ required: true, message: 'شرح را وارد کنید' }]}
                >
                  <Input placeholder="شرح" />
                </Form.Item>

                <Form.Item
                  {...field}
                  name={[field.name, 'quantity']}
                  rules={[{ required: true, message: 'تعداد را وارد کنید' }]}
                >
                  <InputNumber placeholder="تعداد" min={1} />
                </Form.Item>

                <Form.Item
                  {...field}
                  name={[field.name, 'unitPrice']}
                  rules={[{ required: true, message: 'قیمت واحد را وارد کنید' }]}
                >
                  <InputNumber 
                    placeholder="قیمت واحد" 
                    min={0}
                    formatter={value => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                    parser={value => value!.replace(/\$\s?|(,*)/g, '')}
                  />
                </Form.Item>

                <Form.Item>
                  <Button 
                    type="text"
                    icon={<DeleteOutlined />} 
                    onClick={() => {
                      remove(field.name);
                      calculateTotal();
                    }}
                  />
                </Form.Item>
              </Space>
            ))}

            <Form.Item>
              <Button 
                type="dashed" 
                onClick={() => add()} 
                icon={<PlusOutlined />}
              >
                افزودن ردیف
              </Button>
            </Form.Item>
          </>
        )}
      </Form.List>

      <Divider />

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <span>جمع کل مبلغ درخواستی: </span>
          <span style={{ fontSize: '18px', fontWeight: 'bold' }}>
            {totalAmount.toLocaleString('fa-IR')} ریال
          </span>
        </div>

        <Space>
          <Button onClick={onClose}>
            انصراف
          </Button>
          <Button type="primary" htmlType="submit">
            ثبت و ارسال
          </Button>
        </Space>
      </div>
    </Form>
  );
};