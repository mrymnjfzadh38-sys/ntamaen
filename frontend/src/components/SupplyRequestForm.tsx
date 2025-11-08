import React from 'react';
import { Form, Input, Select, InputNumber, Button, DatePicker } from 'antd';
import type { FormInstance } from 'antd/es/form';

const { TextArea } = Input;
const { Option } = Select;

interface SupplyRequestFormData {
    title: string;
    description: string;
    priority: 'high' | 'medium' | 'low';
    amount: number;
    dueDate?: string;
    category: string;
    attachments?: File[];
}

interface SupplyRequestFormProps {
    initialValues?: Partial<SupplyRequestFormData>;
    onSubmit: (values: SupplyRequestFormData) => void;
    onCancel: () => void;
    loading?: boolean;
    categories: Array<{
        id: string;
        name: string;
    }>;
}

const SupplyRequestForm: React.FC<SupplyRequestFormProps> = ({
    initialValues,
    onSubmit,
    onCancel,
    loading = false,
    categories
}) => {
    const [form] = Form.useForm<SupplyRequestFormData>();

    const handleSubmit = async (values: SupplyRequestFormData) => {
        try {
            await form.validateFields();
            onSubmit(values);
        } catch (error) {
            console.error('Form validation error:', error);
        }
    };

    return (
        <Form
            form={form}
            layout="vertical"
            initialValues={initialValues}
            onFinish={handleSubmit}
            className="max-w-2xl mx-auto"
            requiredMark="optional"
        >
            <Form.Item
                label="عنوان درخواست"
                name="title"
                rules={[
                    { required: true, message: 'لطفاً عنوان درخواست را وارد کنید' },
                    { max: 100, message: 'عنوان نمی‌تواند بیش از 100 کاراکتر باشد' }
                ]}
            >
                <Input placeholder="عنوان درخواست را وارد کنید" />
            </Form.Item>

            <Form.Item
                label="توضیحات"
                name="description"
                rules={[
                    { required: true, message: 'لطفاً توضیحات درخواست را وارد کنید' },
                    { max: 1000, message: 'توضیحات نمی‌تواند بیش از 1000 کاراکتر باشد' }
                ]}
            >
                <TextArea
                    rows={4}
                    placeholder="توضیحات درخواست را وارد کنید"
                />
            </Form.Item>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Form.Item
                    label="دسته‌بندی"
                    name="category"
                    rules={[{ required: true, message: 'لطفاً دسته‌بندی را انتخاب کنید' }]}
                >
                    <Select placeholder="دسته‌بندی را انتخاب کنید">
                        {categories.map(category => (
                            <Option key={category.id} value={category.id}>
                                {category.name}
                            </Option>
                        ))}
                    </Select>
                </Form.Item>

                <Form.Item
                    label="اولویت"
                    name="priority"
                    rules={[{ required: true, message: 'لطفاً اولویت را انتخاب کنید' }]}
                >
                    <Select placeholder="اولویت را انتخاب کنید">
                        <Option value="high">فوری</Option>
                        <Option value="medium">متوسط</Option>
                        <Option value="low">عادی</Option>
                    </Select>
                </Form.Item>

                <Form.Item
                    label="مبلغ (ریال)"
                    name="amount"
                    rules={[
                        { required: true, message: 'لطفاً مبلغ را وارد کنید' },
                        { type: 'number', min: 0, message: 'مبلغ نمی‌تواند منفی باشد' }
                    ]}
                >
                    <InputNumber
                        className="w-full"
                        formatter={value => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                        parser={value => value!.replace(/\$\s?|(,*)/g, '')}
                        placeholder="مبلغ درخواستی"
                    />
                </Form.Item>

                <Form.Item
                    label="تاریخ مورد نیاز"
                    name="dueDate"
                >
                    <DatePicker className="w-full" placeholder="انتخاب تاریخ" />
                </Form.Item>
            </div>

            <Form.Item className="flex justify-end space-x-2 mt-6">
                <Button onClick={onCancel}>
                    انصراف
                </Button>
                <Button type="primary" htmlType="submit" loading={loading}>
                    ثبت درخواست
                </Button>
            </Form.Item>
        </Form>
    );
};

export default SupplyRequestForm;