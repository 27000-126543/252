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
  List,
  message,
} from 'antd'
import {
  PlusOutlined,
  EyeOutlined,
  EditOutlined,
  DeleteOutlined,
  EnvironmentOutlined,
} from '@ant-design/icons'
import { useAppStore } from '../store/useAppStore'
import type { Turbine, TurbineStatus } from '../types'
import dayjs from 'dayjs'

const { Option } = Select

const TurbineManagement = () => {
  const turbines = useAppStore((state) => state.turbines)
  const addTurbine = useAppStore((state) => state.addTurbine)
  const updateTurbine = useAppStore((state) => state.updateTurbine)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [isDetailOpen, setIsDetailOpen] = useState(false)
  const [editingTurbine, setEditingTurbine] = useState<Turbine | null>(null)
  const [viewingTurbine, setViewingTurbine] = useState<Turbine | null>(null)
  const [form] = Form.useForm()

  const getStatusTag = (status: TurbineStatus) => {
    const statusMap: Record<TurbineStatus, { color: string; text: string }> = {
      normal: { color: 'green', text: '正常运行' },
      warning: { color: 'gold', text: '告警' },
      error: { color: 'red', text: '故障' },
      maintenance: { color: 'blue', text: '维护中' },
    }
    const info = statusMap[status]
    return <Tag color={info.color}>{info.text}</Tag>
  }

  const handleAdd = () => {
    setEditingTurbine(null)
    form.resetFields()
    setIsModalOpen(true)
  }

  const handleEdit = (turbine: Turbine) => {
    setEditingTurbine(turbine)
    form.setFieldsValue(turbine)
    setIsModalOpen(true)
  }

  const handleView = (turbine: Turbine) => {
    setViewingTurbine(turbine)
    setIsDetailOpen(true)
  }

  const handleDelete = (id: string) => {
    Modal.confirm({
      title: '确认删除',
      content: '确定要删除该风机信息吗？',
      onOk: () => {
        message.success('删除成功')
      },
    })
  }

  const handleSubmit = () => {
    form.validateFields().then((values) => {
      if (editingTurbine) {
        updateTurbine({ ...editingTurbine, ...values })
        message.success('更新成功')
      } else {
        const newTurbine: Turbine = {
          id: `turbine-${Date.now()}`,
          ...values,
          location: {
            lat: values.lat || 30.5,
            lng: values.lng || 122.0,
          },
          faultHistory: [],
        }
        addTurbine(newTurbine)
        message.success('添加成功')
      }
      setIsModalOpen(false)
    })
  }

  const columns = [
    {
      title: '风机编号',
      dataIndex: 'number',
      key: 'number',
      width: 120,
    },
    {
      title: '风机名称',
      dataIndex: 'name',
      key: 'name',
      width: 120,
    },
    {
      title: '型号',
      dataIndex: 'model',
      key: 'model',
      width: 150,
    },
    {
      title: '额定功率(MW)',
      dataIndex: 'ratedPower',
      key: 'ratedPower',
      width: 120,
    },
    {
      title: '生产厂家',
      dataIndex: 'manufacturer',
      key: 'manufacturer',
      width: 120,
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status: TurbineStatus) => getStatusTag(status),
    },
    {
      title: '当前功率(MW)',
      dataIndex: 'currentPower',
      key: 'currentPower',
      width: 120,
      render: (val?: number) => val?.toFixed(2) || '-',
    },
    {
      title: '安装日期',
      dataIndex: 'installationDate',
      key: 'installationDate',
      width: 120,
    },
    {
      title: '操作',
      key: 'action',
      width: 200,
      fixed: 'right' as const,
      render: (_: unknown, record: Turbine) => (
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
        title="风机信息管理"
        extra={
          <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
            新增风机
          </Button>
        }
      >
        <Table
          columns={columns}
          dataSource={turbines}
          rowKey="id"
          scroll={{ x: 1200 }}
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total) => `共 ${total} 台风机`,
          }}
        />
      </Card>

      <Modal
        title={editingTurbine ? '编辑风机' : '新增风机'}
        open={isModalOpen}
        onOk={handleSubmit}
        onCancel={() => setIsModalOpen(false)}
        width={700}
        destroyOnClose
      >
        <Form form={form} layout="vertical">
          <Form.Item
            name="number"
            label="风机编号"
            rules={[{ required: true, message: '请输入风机编号' }]}
          >
            <Input placeholder="例如: WT-001" />
          </Form.Item>
          <Form.Item
            name="name"
            label="风机名称"
            rules={[{ required: true, message: '请输入风机名称' }]}
          >
            <Input placeholder="例如: 风机1号" />
          </Form.Item>
          <Form.Item
            name="model"
            label="型号"
            rules={[{ required: true, message: '请输入型号' }]}
          >
            <Input placeholder="例如: SEW-6.25-172" />
          </Form.Item>
          <Form.Item
            name="ratedPower"
            label="额定功率(MW)"
            rules={[{ required: true, message: '请输入额定功率' }]}
          >
            <InputNumber min={0} step={0.1} style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item
            name="manufacturer"
            label="生产厂家"
            rules={[{ required: true, message: '请输入生产厂家' }]}
          >
            <Select placeholder="请选择生产厂家">
              <Option value="上海电气">上海电气</Option>
              <Option value="金风科技">金风科技</Option>
              <Option value="远景能源">远景能源</Option>
              <Option value="明阳智能">明阳智能</Option>
            </Select>
          </Form.Item>
          <Form.Item name="status" label="状态" initialValue="normal">
            <Select>
              <Option value="normal">正常运行</Option>
              <Option value="warning">告警</Option>
              <Option value="error">故障</Option>
              <Option value="maintenance">维护中</Option>
            </Select>
          </Form.Item>
          <Form.Item label="位置坐标">
            <Space>
              <Form.Item name={['location', 'lat']} noStyle>
                <InputNumber placeholder="纬度" min={-90} max={90} step={0.0001} />
              </Form.Item>
              <Form.Item name={['location', 'lng']} noStyle>
                <InputNumber placeholder="经度" min={-180} max={180} step={0.0001} />
              </Form.Item>
            </Space>
          </Form.Item>
          <Form.Item name="installationDate" label="安装日期">
            <Input type="date" />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="风机详情"
        open={isDetailOpen}
        onCancel={() => setIsDetailOpen(false)}
        footer={null}
        width={800}
        destroyOnClose
      >
        {viewingTurbine && (
          <div>
            <Descriptions bordered column={2}>
              <Descriptions.Item label="风机编号">
                {viewingTurbine.number}
              </Descriptions.Item>
              <Descriptions.Item label="风机名称">
                {viewingTurbine.name}
              </Descriptions.Item>
              <Descriptions.Item label="型号">
                {viewingTurbine.model}
              </Descriptions.Item>
              <Descriptions.Item label="额定功率">
                {viewingTurbine.ratedPower} MW
              </Descriptions.Item>
              <Descriptions.Item label="生产厂家">
                {viewingTurbine.manufacturer}
              </Descriptions.Item>
              <Descriptions.Item label="状态">
                {getStatusTag(viewingTurbine.status)}
              </Descriptions.Item>
              <Descriptions.Item label="当前功率">
                {viewingTurbine.currentPower?.toFixed(2) || '-'} MW
              </Descriptions.Item>
              <Descriptions.Item label="风速">
                {viewingTurbine.windSpeed?.toFixed(1) || '-'} m/s
              </Descriptions.Item>
              <Descriptions.Item label="温度">
                {viewingTurbine.temperature?.toFixed(1) || '-'} °C
              </Descriptions.Item>
              <Descriptions.Item label="转速">
                {viewingTurbine.rotorSpeed?.toFixed(1) || '-'} rpm
              </Descriptions.Item>
              <Descriptions.Item label="安装日期">
                {viewingTurbine.installationDate}
              </Descriptions.Item>
              <Descriptions.Item label="上次维护">
                {viewingTurbine.lastMaintenanceDate || '-'}
              </Descriptions.Item>
              <Descriptions.Item label="位置" span={2}>
                <EnvironmentOutlined /> 纬度: {viewingTurbine.location.lat.toFixed(4)}, 经度:{' '}
                {viewingTurbine.location.lng.toFixed(4)}
              </Descriptions.Item>
            </Descriptions>

            <Card
              title="故障历史记录"
              style={{ marginTop: 16 }}
              size="small"
            >
              <List
                dataSource={viewingTurbine.faultHistory}
                renderItem={(item) => (
                  <List.Item>
                    <List.Item.Meta
                      title={
                        <Space>
                          <span>{item.description}</span>
                          <Tag color={item.resolved ? 'green' : 'red'}>
                            {item.resolved ? '已解决' : '未解决'}
                          </Tag>
                        </Space>
                      }
                      description={
                        <div>
                          <div>类型: {item.faultType}</div>
                          <div>
                            发生时间: {dayjs(item.date).format('YYYY-MM-DD')}
                            {item.resolvedDate &&
                              ` | 解决时间: ${dayjs(item.resolvedDate).format('YYYY-MM-DD')}`}
                          </div>
                        </div>
                      }
                    />
                  </List.Item>
                )}
              />
              {viewingTurbine.faultHistory.length === 0 && (
                <div style={{ textAlign: 'center', padding: 20, color: '#999' }}>
                  暂无故障记录
                </div>
              )}
            </Card>
          </div>
        )}
      </Modal>
    </div>
  )
}

export default TurbineManagement
