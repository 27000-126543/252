import { useState } from 'react'
import {
  Table,
  Button,
  Space,
  Tag,
  Modal,
  Form,
  Input,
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
  PhoneOutlined,
  SafetyCertificateOutlined,
  StarOutlined,
} from '@ant-design/icons'
import { useAppStore } from '../store/useAppStore'
import type { Technician, SkillLevel } from '../types'

const { Option } = Select

const Personnel = () => {
  const technicians = useAppStore((state) => state.technicians)
  const addTechnician = useAppStore((state) => state.addTechnician)
  const updateTechnician = useAppStore((state) => state.updateTechnician)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [isDetailOpen, setIsDetailOpen] = useState(false)
  const [editingTech, setEditingTech] = useState<Technician | null>(null)
  const [viewingTech, setViewingTech] = useState<Technician | null>(null)
  const [form] = Form.useForm()

  const getSkillLevelTag = (level: SkillLevel) => {
    const levelMap: Record<SkillLevel, { color: string; text: string }> = {
      junior: { color: 'blue', text: '初级' },
      intermediate: { color: 'cyan', text: '中级' },
      senior: { color: 'purple', text: '高级' },
      expert: { color: 'gold', text: '专家' },
    }
    const info = levelMap[level]
    return <Tag color={info.color} icon={<StarOutlined />}>{info.text}</Tag>
  }

  const getStatusTag = (status: Technician['status']) => {
    const statusMap: Record<Technician['status'], { color: string; text: string }> = {
      available: { color: 'green', text: '在岗' },
      onDuty: { color: 'blue', text: '出勤中' },
      leave: { color: 'orange', text: '休假' },
    }
    const info = statusMap[status]
    return <Tag color={info.color}>{info.text}</Tag>
  }

  const handleAdd = () => {
    setEditingTech(null)
    form.resetFields()
    setIsModalOpen(true)
  }

  const handleEdit = (tech: Technician) => {
    setEditingTech(tech)
    form.setFieldsValue(tech)
    setIsModalOpen(true)
  }

  const handleView = (tech: Technician) => {
    setViewingTech(tech)
    setIsDetailOpen(true)
  }

  const handleDelete = (id: string) => {
    Modal.confirm({
      title: '确认删除',
      content: '确定要删除该维修人员信息吗？',
      onOk: () => {
        message.success('删除成功')
      },
    })
  }

  const handleSubmit = () => {
    form.validateFields().then((values) => {
      if (editingTech) {
        updateTechnician({ ...editingTech, ...values })
        message.success('更新成功')
      } else {
        const newTech: Technician = {
          id: `tech-${Date.now()}`,
          ...values,
          certifications: values.certifications || [],
          specialties: values.specialties || [],
        }
        addTechnician(newTech)
        message.success('添加成功')
      }
      setIsModalOpen(false)
    })
  }

  const columns = [
    {
      title: '工号',
      dataIndex: 'employeeId',
      key: 'employeeId',
      width: 120,
    },
    {
      title: '姓名',
      dataIndex: 'name',
      key: 'name',
      width: 100,
    },
    {
      title: '技能等级',
      dataIndex: 'skillLevel',
      key: 'skillLevel',
      width: 100,
      render: (level: SkillLevel) => getSkillLevelTag(level),
    },
    {
      title: '证书',
      dataIndex: 'certifications',
      key: 'certifications',
      width: 200,
      render: (certs: string[]) => (
        <Space wrap>
          {certs.slice(0, 2).map((cert, index) => (
            <Tag key={index} icon={<SafetyCertificateOutlined />}>
              {cert}
            </Tag>
          ))}
          {certs.length > 2 && <Tag>+{certs.length - 2}</Tag>}
        </Space>
      ),
    },
    {
      title: '专长',
      dataIndex: 'specialties',
      key: 'specialties',
      width: 200,
      render: (specialties: string[]) => (
        <Space wrap>
          {specialties.slice(0, 2).map((spec, index) => (
            <Tag key={index}>{spec}</Tag>
          ))}
          {specialties.length > 2 && <Tag>+{specialties.length - 2}</Tag>}
        </Space>
      ),
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status: Technician['status']) => getStatusTag(status),
    },
    {
      title: '操作',
      key: 'action',
      width: 200,
      fixed: 'right' as const,
      render: (_: unknown, record: Technician) => (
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
        title="维修人员管理"
        extra={
          <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
            新增人员
          </Button>
        }
      >
        <Table
          columns={columns}
          dataSource={technicians}
          rowKey="id"
          scroll={{ x: 1100 }}
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total) => `共 ${total} 名维修人员`,
          }}
        />
      </Card>

      <Modal
        title={editingTech ? '编辑人员' : '新增人员'}
        open={isModalOpen}
        onOk={handleSubmit}
        onCancel={() => setIsModalOpen(false)}
        width={700}
        destroyOnClose
      >
        <Form form={form} layout="vertical">
          <Form.Item
            name="employeeId"
            label="工号"
            rules={[{ required: true, message: '请输入工号' }]}
          >
            <Input placeholder="例如: EMP001" />
          </Form.Item>
          <Form.Item
            name="name"
            label="姓名"
            rules={[{ required: true, message: '请输入姓名' }]}
          >
            <Input placeholder="请输入姓名" />
          </Form.Item>
          <Form.Item
            name="phone"
            label="联系电话"
            rules={[{ required: true, message: '请输入联系电话' }]}
          >
            <Input placeholder="请输入联系电话" />
          </Form.Item>
          <Form.Item
            name="skillLevel"
            label="技能等级"
            rules={[{ required: true, message: '请选择技能等级' }]}
            initialValue="junior"
          >
            <Select>
              <Option value="junior">初级</Option>
              <Option value="intermediate">中级</Option>
              <Option value="senior">高级</Option>
              <Option value="expert">专家</Option>
            </Select>
          </Form.Item>
          <Form.Item
            name="certifications"
            label="证书"
          >
            <Select mode="tags" placeholder="请输入或选择证书" />
          </Form.Item>
          <Form.Item
            name="specialties"
            label="专长"
          >
            <Select mode="tags" placeholder="请输入或选择专长" />
          </Form.Item>
          <Form.Item name="status" label="状态" initialValue="available">
            <Select>
              <Option value="available">在岗</Option>
              <Option value="onDuty">出勤中</Option>
              <Option value="leave">休假</Option>
            </Select>
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="人员详情"
        open={isDetailOpen}
        onCancel={() => setIsDetailOpen(false)}
        footer={null}
        width={700}
        destroyOnClose
      >
        {viewingTech && (
          <Descriptions bordered column={2}>
            <Descriptions.Item label="工号">
              {viewingTech.employeeId}
            </Descriptions.Item>
            <Descriptions.Item label="姓名">
              {viewingTech.name}
            </Descriptions.Item>
            <Descriptions.Item label="技能等级">
              {getSkillLevelTag(viewingTech.skillLevel)}
            </Descriptions.Item>
            <Descriptions.Item label="状态">
              {getStatusTag(viewingTech.status)}
            </Descriptions.Item>
            <Descriptions.Item label="联系电话">
              <Space>
                <PhoneOutlined />
                {viewingTech.phone}
              </Space>
            </Descriptions.Item>
            <Descriptions.Item label="当前任务">
              {viewingTech.currentTaskId || '无'}
            </Descriptions.Item>
            <Descriptions.Item label="证书" span={2}>
              <Space wrap>
                {viewingTech.certifications.length > 0 ? (
                  viewingTech.certifications.map((cert, index) => (
                    <Tag key={index} icon={<SafetyCertificateOutlined />}>
                      {cert}
                    </Tag>
                  ))
                ) : (
                  '-'
                )}
              </Space>
            </Descriptions.Item>
            <Descriptions.Item label="专长" span={2}>
              <Space wrap>
                {viewingTech.specialties.length > 0 ? (
                  viewingTech.specialties.map((spec, index) => (
                    <Tag key={index} color="blue">
                      {spec}
                    </Tag>
                  ))
                ) : (
                  '-'
                )}
              </Space>
            </Descriptions.Item>
          </Descriptions>
        )}
      </Modal>
    </div>
  )
}

export default Personnel
