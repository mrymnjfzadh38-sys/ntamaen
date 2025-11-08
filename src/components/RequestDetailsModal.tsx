import React from 'react';
import { Modal, Descriptions, Tag, Button, Space } from 'antd';
import { useNavigate } from 'react-router-dom';

interface RequestDetailsModalProps {
  visible: boolean;
  onClose: () => void;
  request?: any;
}

const RequestDetailsModal: React.FC<RequestDetailsModalProps> = ({
  visible,
  onClose,
  request
}) => {
  const navigate = useNavigate();

  if (!request) return null;

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent': return 'red';
      case 'high': return 'orange';
      case 'medium': return 'blue';
      case 'low': return 'green';
      default: return 'default';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'orange';
      case 'approved': return 'green';
      case 'rejected': return 'red';
      case 'in_progress': return 'blue';
      default: return 'default';
    }
  };

  return (
    <Modal
      title={`جزئیات درخواست #${request.id}`}
      visible={visible}
      onCancel={onClose}
      footer={[
        <Button key="close" onClick={onClose}>
          بستن
        </Button>
      ]}
      width={800}
    >
      <Descriptions bordered column={2}>
        <Descriptions.Item label="عنوان" span={2}>
          {request.title}
        </Descriptions.Item>
        <Descriptions.Item label="نوع درخواست">
          {request.type === 'administrative' && 'اداری'}
          {request.type === 'financial' && 'مالی'}
          {request.type === 'technical' && 'فنی'}
          {request.type === 'personnel' && 'پرسنلی'}
        </Descriptions.Item>
        <Descriptions.Item label="اولویت">
          <Tag color={getPriorityColor(request.priority)}>
            {request.priority === 'urgent' && 'فوری'}
            {request.priority === 'high' && 'بالا'}
            {request.priority === 'medium' && 'متوسط'}
            {request.priority === 'low' && 'کم'}
          </Tag>
        </Descriptions.Item>
        <Descriptions.Item label="وضعیت">
          <Tag color={getStatusColor(request.status)}>
            {request.status === 'pending' && 'در انتظار'}
            {request.status === 'approved' && 'تأیید شده'}
            {request.status === 'rejected' && 'رد شده'}
            {request.status === 'in_progress' && 'در حال بررسی'}
          </Tag>
        </Descriptions.Item>
        <Descriptions.Item label="تاریخ ایجاد">
          {new Date(request.createdAt).toLocaleDateString('fa-IR')}
        </Descriptions.Item>
        <Descriptions.Item label="ایجاد کننده">
          {request.creator}
        </Descriptions.Item>
        <Descriptions.Item label="توضیحات" span={2}>
          {request.description}
        </Descriptions.Item>
      </Descriptions>

      <Space style={{ marginTop: '16px' }}>
        <Button type="primary" onClick={() => navigate(`/requests/${request.id}/edit`)}>
          ویرایش
        </Button>
        <Button onClick={() => navigate(`/requests/${request.id}/track`)}>
          پیگیری
        </Button>
      </Space>
    </Modal>
  );
};

export default RequestDetailsModal;