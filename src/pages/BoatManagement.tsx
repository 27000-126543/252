import { useState } from 'react'
import {
  Table,
  Button,
  Space,
  Tag,
  Modal,
  Form,
  Input,
  InputNumber,
  Select,
  Card,
  Descriptions,
  message,
} from 'antd'
import {
  PlusOutlined,
  EyeOutlined,
  EditOutlined,
  DeleteOutlined,
  EnvironmentOutlined,
  UserOutlined,
} from '@ant-design/icons'
import { useAppStore } from '../store/useAppStore'
import type { Boat, BoatStatus } from '../types'

const { Option } = Select

const BoatManagement = () => {
  const boats = useAppStore((state) => state.boats)
  const addBoat = useAppStore((state) => state.addBoat)
  const updateBoat = useAppStore((state) => state.updateBoat)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [isDetailOpen, setIsDetailOpen] = useState(false)
  const [editingBoat, setEditingBoat] = useState<Boat | null>(null)
  const [viewingBoat, setViewingBoat] = useState<Boat | null>(null)
  const [form] = Form.useForm()

  const getStatusTag = (status: BoatStatus) => {
    const statusMap: Record<BoatStatus, { color: string; text: string }> = {
      idle: { color: 'green', text: '空闲' },
      working: { color: 'blue', text: '作业中' },
      maintenance: { color: 'gold', text: '维护中' },
      disabled: { color: 'red', text: '禁用' },
    }
    const info = statusMap[status]
    return <Tag color={info.color}>{info.text}</Tag>
  }

  const handleAdd = () => {
    setEditingBoat(null)
    form.resetFields()
    setIsModalOpen(true)
  }

  const handleEdit = (boat: Boat) => {
    setEditingBoat(boat)
    form.setFieldsValue({
      ...boat,
      lat: boat.currentLocation.lat,
      lng: boat.currentLocation.lng,
    })
    setIsModalOpen(true)
  }

  const handleView = (boat: Boat) => {
    setViewingBoat(boat)
    setIsDetailOpen(true)
  }

  const handleDelete = (id: string) => {
    Modal.confirm({
      title: '确认删除',
      content: '确定要删除该船只信息吗？',
      onOk: () => {
        message.success('删除成功')
      },
    })
  }

  const handleSubmit = () => {
    form.validateFields().then((values) => {
      if (editingBoat) {
        updateBoat({
          ...editingBoat,
          ...values,
          currentLocation: {
            lat: values.lat || editingBoat.currentLocation.lat,
            lng: values.lng || editingBoat.currentLocation.lng,
          },
        })
        message.success('更新成功')
      } else {
        const newBoat: Boat = {
          id: `boat-${Date.now()}`,
          ...values,
          currentLocation: {
            lat: values.lat || 30.5,
            lng: values.lng || 122.0,
          },
          crew: values.crew || [],
          lastMaintenanceDate: values.lastMaintenanceDate || new Date().toISOString().split('T')[0],
        }
        addBoat(newBoat)
        message.success('添加成功')
      }
      setIsModalOpen(false)
    })
  }

  const columns = [
    {
      title: '船只编号',
      dataIndex: 'number',
      key: 'number',
      width: 120,
    },
    {
      title: '船只名称',
      dataIndex: 'name',
      key: 'name',
      width: 120,
    },
    {
      title: '容量(人)',
      dataIndex: 'capacity',
      key: 'capacity',
      width: 100,
    },
    {
      title: '速度(节)',
      dataIndex: 'speed',
      key: 'speed',
      width: 100,
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status: BoatStatus) => getStatusTag(status),
    },
    {
      title: '位置',
      key: 'location',
      width: 200,
      render: (_: unknown, record: Boat) => (
        <Space>
          <EnvironmentOutlined />
          <span>
            {record.currentLocation.lat.toFixed(4)}, {record.currentLocation.lng.toFixed(4)}
          </span>
        </Space>
      ),
    },
    {
      title: '操作',
      key: 'action',
      width: 200,
      fixed: 'right' as const,
      render: (_: unknown, record: Boat) => (
        <Space>
          <Button
            type="link"
            icon={<EyeOutlined />}
            onClick={() => handleView(record)}
          >
            详情
          </Button>
          <Button
            type="link"
            icon={<EditOutlined />}
            onClick={() => handleEdit(record)}
          >
            编辑
          </Button>
          <Button
            type="link"
            danger
            icon={<DeleteOutlined />}
            onClick={() => handleDelete(record.id)}
          >
            删除
          </Button>
        </Space>
      ),
    },
  ]

  return (
    <div>
      <Card
        title="运维船只管理"
        extra={
          <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
            新增船只
          </Button>
        }
      >
        <Table
          columns={columns}
          dataSource={boats}
          rowKey="id"
          scroll={{ x: 1000 }}
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total) => `共 ${total} 艘船只`,
          }}
        />
      </Card>

      <Modal
        title={editingBoat ? '编辑船只' : '新增船只'}
        open={isModalOpen}
        onOk={handleSubmit}
        onCancel={() => setIsModalOpen(false)}
        width={700}
        destroyOnClose
      >
        <Form form={form} layout="vertical">
          <Form.Item
            name="number"
            label="船只编号"
            rules={[{ required: true, message: '请输入船只编号' }]}
          >
            <Input placeholder="例如: YW-001" />
          </Form.Item>
          <Form.Item
            name="name"
            label="船只名称"
            rules={[{ required: true, message: '请输入船只名称' }]}
          >
            <Input placeholder="例如: 运维一号" />
          </Form.Item>
          <Form.Item
            name="capacity"
            label="容量(人)"
            rules={[{ required: true, message: '请输入容量' }]}
          >
            <InputNumber min={1} max={50} style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item
            name="speed"
            label="速度(节)"
            rules={[{ required: true, message: '请输入速度' }]}
          >
            <InputNumber min={0} max={60} step={0.5} style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="status" label="状态" initialValue="idle">
            <Select>
              <Option value="idle">空闲</Option>
              <Option value="working">作业中</Option>
              <Option value="maintenance">维护中</Option>
              <Option value="disabled">禁用</Option>
            </Select>
          </Form.Item>
          <Form.Item label="当前位置">
            <Space>
              <Form.Item name="lat" noStyle>
                <InputNumber placeholder="纬度" min={-90} max={90} step={0.0001} />
              </Form.Item>
              <Form.Item name="lng" noStyle>
                <InputNumber placeholder="经度" min={-180} max={180} step={0.0001} />
              </Form.Item>
            </Space>
          </Form.Item>
          <Form.Item
            name="crew"
            label="船员"
          >
            <Select mode="tags" placeholder="请输入船员姓名" />
          </Form.Item>
          <Form.Item name="lastMaintenanceDate" label="上次维护日期">
            <Input type="date" />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="船只详情"
        open={isDetailOpen}
        onCancel={() => setIsDetailOpen(false)}
        footer={null}
        width={700}
        destroyOnClose
      >
        {viewingBoat && (
          <Descriptions bordered column={2}>
            <Descriptions.Item label="船只编号">
              {viewingBoat.number}
            </Descriptions.Item>
            <Descriptions.Item label="船只名称">
              {viewingBoat.name}
            </Descriptions.Item>
            <Descriptions.Item label="容量">
              {viewingBoat.capacity} 人
            </Descriptions.Item>
            <Descriptions.Item label="速度">
              {viewingBoat.speed} 节
            </Descriptions.Item>
            <Descriptions.Item label="状态">
              {getStatusTag(viewingBoat.status)}
            </Descriptions.Item>
            <Descriptions.Item label="上次维护日期">
              {viewingBoat.lastMaintenanceDate || '-'}
            </Descriptions.Item>
            <Descriptions.Item label="位置" span={2}>
              <EnvironmentOutlined /> 纬度: {viewingBoat.currentLocation.lat.toFixed(4)}, 经度:{' '}
              {viewingBoat.currentLocation.lng.toFixed(4)}
            </Descriptions.Item>
            <Descriptions.Item label="船员" span={2}>
              <Space wrap>
                {viewingBoat.crew.length > 0 ? (
                  viewingBoat.crew.map((member, index) => (
                    <Tag key={index} icon={<UserOutlined />}>
                      {member}
                    </Tag>
                  ))
                ) : (
                  '-'
                )}
              </Space>
            </Descriptions.Item>
            <Descriptions.Item label="当前任务">
              {viewingBoat.currentTaskId || '无'}
            </Descriptions.Item>
          </Descriptions>
        )}
      </Modal>
    </div>
  )
}

export default BoatManagement
