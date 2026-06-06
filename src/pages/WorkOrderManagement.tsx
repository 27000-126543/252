import { useState, useMemo } from 'react'
import {
  Card,
  Table,
  Button,
  Space,
  Tag,
  Modal,
  Form,
  Input,
  Select,
  message,
  Descriptions,
  Tabs,
  Badge,
  Divider,
  Timeline,
  Row,
  Col,
} from 'antd'
import {
  EyeOutlined,
  CheckCircleOutlined,
  PlayCircleOutlined,
  EnvironmentOutlined,
  ClockCircleOutlined,
  UserOutlined,
  AppstoreOutlined,
  FilterOutlined,
  FileTextOutlined,
  ToolOutlined,
} from '@ant-design/icons'
import { useAppStore } from '../store/useAppStore'
import type { WorkOrder, WorkOrderStatus } from '../types'
import dayjs from 'dayjs'

const { TextArea } = Input
const { Option } = Select
const { TabPane } = Tabs

const WorkOrderManagement = () => {
  const workOrders = useAppStore((state) => state.workOrders)
  const technicians = useAppStore((state) => state.technicians)
  const spareParts = useAppStore((state) => state.spareParts)
  const startWorkOrder = useAppStore((state) => state.startWorkOrder)
  const completeWorkOrder = useAppStore((state) => state.completeWorkOrder)
  const approveWorkOrder = useAppStore((state) => state.approveWorkOrder)
  const useSpareParts = useAppStore((state) => state.useSpareParts)

  const [isDetailOpen, setIsDetailOpen] = useState(false)
  const [isCompleteOpen, setIsCompleteOpen] = useState(false)
  const [viewingOrder, setViewingOrder] = useState<WorkOrder | null>(null)
  const [completingOrder, setCompletingOrder] = useState<WorkOrder | null>(null)
  const [activeTab, setActiveTab] = useState<string>('all')
  const [form] = Form.useForm()

  const getPriorityTag = (priority: WorkOrder['priority']) => {
    const priorityMap = {
      low: { color: 'green', text: '低' },
      medium: { color: 'blue', text: '中' },
      high: { color: 'orange', text: '高' },
      urgent: { color: 'red', text: '紧急' },
    }
    const info = priorityMap[priority]
    return <Tag color={info.color}>{info.text}</Tag>
  }

  const getStatusTag = (status: WorkOrderStatus) => {
    const statusMap: Record<WorkOrderStatus, { color: string; text: string }> = {
      pending: { color: 'gold', text: '待审批' },
      approved: { color: 'blue', text: '已批准' },
      rejected: { color: 'red', text: '已拒绝' },
      inProgress: { color: 'cyan', text: '进行中' },
      completed: { color: 'green', text: '已完成' },
      adjusting: { color: 'purple', text: '调整中' },
    }
    const info = statusMap[status]
    return <Tag color={info.color}>{info.text}</Tag>
  }

  const getTaskTypeIcon = (type: string) => {
    if (type.includes('维修')) return <ToolOutlined style={{ color: '#ff4d4f' }} />
    if (type.includes('维护')) return <AppstoreOutlined style={{ color: '#1890ff' }} />
    if (type.includes('排查')) return <EyeOutlined style={{ color: '#fa8c16' }} />
    return <FileTextOutlined style={{ color: '#52c41a' }} />
  }

  const filteredOrders = useMemo(() => {
    if (activeTab === 'all') return workOrders
    return workOrders.filter((o) => o.status === activeTab)
  }, [workOrders, activeTab])

  const statusCounts = useMemo(() => {
    return {
      all: workOrders.length,
      pending: workOrders.filter((o) => o.status === 'pending').length,
      approved: workOrders.filter((o) => o.status === 'approved').length,
      inProgress: workOrders.filter((o) => o.status === 'inProgress').length,
      completed: workOrders.filter((o) => o.status === 'completed').length,
      rejected: workOrders.filter((o) => o.status === 'rejected').length,
    }
  }, [workOrders])

  const handleViewDetail = (order: WorkOrder) => {
    setViewingOrder(order)
    setIsDetailOpen(true)
  }

  const handleStart = (order: WorkOrder) => {
    Modal.confirm({
      title: '确认开始作业',
      content: `确定开始执行工单 ${order.id} 吗？`,
      okText: '开始作业',
      cancelText: '取消',
      onOk: () => {
        startWorkOrder(order.id)
        message.success('作业已开始')
      },
    })
  }

  const handleComplete = (order: WorkOrder) => {
    setCompletingOrder(order)
    form.resetFields()
    setIsCompleteOpen(true)
  }

  const handleCompleteSubmit = () => {
    form.validateFields().then((values) => {
      if (completingOrder) {
        completeWorkOrder(completingOrder.id, values.notes)
        if (values.useParts) {
          useSpareParts(completingOrder.id)
        }
        message.success('工单已标记完成')
        setIsCompleteOpen(false)
      }
    })
  }

  const handleApprove = (order: WorkOrder) => {
    Modal.confirm({
      title: '确认批准',
      content: `确定批准工单 ${order.id} 吗？`,
      onOk: () => {
        approveWorkOrder(order.id, true)
        message.success('工单已批准')
      },
    })
  }

  const columns = [
    {
      title: '工单编号',
      dataIndex: 'id',
      key: 'id',
      width: 160,
      render: (id: string) => (
        <Space>
          <FileTextOutlined />
          <span style={{ fontFamily: 'monospace' }}>{id}</span>
        </Space>
      ),
    },
    {
      title: '风机编号',
      dataIndex: 'turbineNumber',
      key: 'turbineNumber',
      width: 100,
    },
    {
      title: '任务类型',
      key: 'taskType',
      width: 120,
      render: (_: unknown, record: WorkOrder) => (
        <Space>
          {getTaskTypeIcon(record.taskType)}
          {record.taskType}
        </Space>
      ),
    },
    {
      title: '优先级',
      dataIndex: 'priority',
      key: 'priority',
      width: 80,
      render: (priority: WorkOrder['priority']) => getPriorityTag(priority),
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status: WorkOrderStatus) => getStatusTag(status),
    },
    {
      title: '指派船只',
      dataIndex: 'assignedBoatName',
      key: 'assignedBoatName',
      width: 100,
      render: (name?: string) => name || '-',
    },
    {
      title: '作业人员',
      key: 'technicians',
      width: 150,
      render: (_: unknown, record: WorkOrder) => {
        const names = record.assignedTechnicians
          .map((id) => technicians.find((t) => t.id === id)?.name)
          .filter(Boolean)
        return names.length > 0 ? (
          <Space wrap>
            {names.map((name, idx) => (
              <Tag key={idx} icon={<UserOutlined />}>
                {name}
              </Tag>
            ))}
          </Space>
        ) : (
          '-'
        )
      },
    },
    {
      title: '预计时长',
      dataIndex: 'estimatedDuration',
      key: 'estimatedDuration',
      width: 100,
      render: (duration: number) => `${Math.floor(duration / 60)}h ${duration % 60}m`,
    },
    {
      title: '创建日期',
      dataIndex: 'date',
      key: 'date',
      width: 110,
    },
    {
      title: '操作',
      key: 'action',
      width: 220,
      fixed: 'right' as const,
      render: (_: unknown, record: WorkOrder) => (
        <Space>
          <Button type="link" icon={<EyeOutlined />} onClick={() => handleViewDetail(record)}>
            详情
          </Button>
          {record.status === 'pending' && (
            <Button type="link" icon={<CheckCircleOutlined />} onClick={() => handleApprove(record)}>
              批准
            </Button>
          )}
          {record.status === 'approved' && (
            <Button type="link" icon={<PlayCircleOutlined />} onClick={() => handleStart(record)}>
              开始
            </Button>
          )}
          {record.status === 'inProgress' && (
            <Button type="link" icon={<CheckCircleOutlined />} onClick={() => handleComplete(record)}>
              完成
            </Button>
          )}
        </Space>
      ),
    },
  ]

  const getTimeLineEvents = (order: WorkOrder) => {
    const events = []
    events.push({
      color: 'blue',
      children: (
        <div>
          <p style={{ margin: 0, fontWeight: 500 }}>工单创建</p>
          <p style={{ margin: 0, color: '#999', fontSize: 12 }}>
            {order.createdBy} · {dayjs(order.createdAt).format('YYYY-MM-DD HH:mm')}
          </p>
        </div>
      ),
    })
    if (order.approvedAt) {
      events.push({
        color: 'green',
        children: (
          <div>
            <p style={{ margin: 0, fontWeight: 500 }}>
              {order.status === 'rejected' ? '工单已拒绝' : '工单已批准'}
            </p>
            <p style={{ margin: 0, color: '#999', fontSize: 12 }}>
              {order.approvedBy} · {dayjs(order.approvedAt).format('YYYY-MM-DD HH:mm')}
            </p>
            {order.rejectionReason && (
              <p style={{ margin: 0, color: '#ff4d4f', fontSize: 12 }}>原因: {order.rejectionReason}</p>
            )}
          </div>
        ),
      })
    }
    if (order.startTime) {
      events.push({
        color: 'cyan',
        children: (
          <div>
            <p style={{ margin: 0, fontWeight: 500 }}>开始作业</p>
            <p style={{ margin: 0, color: '#999', fontSize: 12 }}>
              {dayjs(order.startTime).format('YYYY-MM-DD HH:mm')}
            </p>
          </div>
        ),
      })
    }
    if (order.boardTime) {
      events.push({
        color: 'purple',
        children: (
          <div>
            <p style={{ margin: 0, fontWeight: 500 }}>登机时间</p>
            <p style={{ margin: 0, color: '#999', fontSize: 12 }}>
              {dayjs(order.boardTime).format('YYYY-MM-DD HH:mm')}
            </p>
            {order.checkInLocation && (
              <p style={{ margin: 0, color: '#1890ff', fontSize: 12 }}>
                <EnvironmentOutlined /> {order.checkInLocation.lat.toFixed(4)},{' '}
                {order.checkInLocation.lng.toFixed(4)}
              </p>
            )}
          </div>
        ),
      })
    }
    if (order.endTime) {
      events.push({
        color: 'green',
        children: (
          <div>
            <p style={{ margin: 0, fontWeight: 500 }}>作业完成</p>
            <p style={{ margin: 0, color: '#999', fontSize: 12 }}>
              {dayjs(order.endTime).format('YYYY-MM-DD HH:mm')}
            </p>
            {order.notes && (
              <p style={{ margin: 0, color: '#666', fontSize: 12 }}>备注: {order.notes}</p>
            )}
          </div>
        ),
      })
    }
    if (order.leaveTime) {
      events.push({
        color: 'green',
        children: (
          <div>
            <p style={{ margin: 0, fontWeight: 500 }}>离机时间</p>
            <p style={{ margin: 0, color: '#999', fontSize: 12 }}>
              {dayjs(order.leaveTime).format('YYYY-MM-DD HH:mm')}
            </p>
            {order.checkOutLocation && (
              <p style={{ margin: 0, color: '#1890ff', fontSize: 12 }}>
                <EnvironmentOutlined /> {order.checkOutLocation.lat.toFixed(4)},{' '}
                {order.checkOutLocation.lng.toFixed(4)}
              </p>
            )}
          </div>
        ),
      })
    }
    return events
  }

  return (
    <div>
      <Card
        title="作业工单管理"
        extra={
          <Space>
            <FilterOutlined />
            <span style={{ color: '#666' }}>共 {workOrders.length} 条工单</span>
          </Space>
        }
      >
        <Tabs activeKey={activeTab} onChange={setActiveTab}>
          <TabPane
            tab={
              <span>
                全部 <Badge count={statusCounts.all} style={{ backgroundColor: '#1890ff' }} />
              </span>
            }
            key="all"
          />
          <TabPane
            tab={
              <span>
                待审批 <Badge count={statusCounts.pending} style={{ backgroundColor: '#faad14' }} />
              </span>
            }
            key="pending"
          />
          <TabPane
            tab={
              <span>
                已批准 <Badge count={statusCounts.approved} style={{ backgroundColor: '#1890ff' }} />
              </span>
            }
            key="approved"
          />
          <TabPane
            tab={
              <span>
                进行中 <Badge count={statusCounts.inProgress} style={{ backgroundColor: '#13c2c2' }} />
              </span>
            }
            key="inProgress"
          />
          <TabPane
            tab={
              <span>
                已完成 <Badge count={statusCounts.completed} style={{ backgroundColor: '#52c41a' }} />
              </span>
            }
            key="completed"
          />
          <TabPane
            tab={
              <span>
                已拒绝 <Badge count={statusCounts.rejected} style={{ backgroundColor: '#ff4d4f' }} />
              </span>
            }
            key="rejected"
          />
        </Tabs>

        <Table
          columns={columns}
          dataSource={filteredOrders}
          rowKey="id"
          scroll={{ x: 1400 }}
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total) => `共 ${total} 条记录`,
          }}
        />
      </Card>

      <Modal
        title="工单详情"
        open={isDetailOpen}
        onCancel={() => setIsDetailOpen(false)}
        footer={null}
        width={900}
        destroyOnClose
      >
        {viewingOrder && (
          <div>
            <Row gutter={[16, 16]}>
              <Col span={14}>
                <Descriptions bordered column={2} size="small" title="基本信息">
                  <Descriptions.Item label="工单编号" span={2}>
                    <Space>
                      <FileTextOutlined />
                      <span style={{ fontFamily: 'monospace', fontWeight: 500 }}>{viewingOrder.id}</span>
                    </Space>
                  </Descriptions.Item>
                  <Descriptions.Item label="风机编号">{viewingOrder.turbineNumber}</Descriptions.Item>
                  <Descriptions.Item label="任务类型">
                    <Space>
                      {getTaskTypeIcon(viewingOrder.taskType)}
                      {viewingOrder.taskType}
                    </Space>
                  </Descriptions.Item>
                  <Descriptions.Item label="优先级">{getPriorityTag(viewingOrder.priority)}</Descriptions.Item>
                  <Descriptions.Item label="状态">{getStatusTag(viewingOrder.status)}</Descriptions.Item>
                  <Descriptions.Item label="预计时长">
                    <Space>
                      <ClockCircleOutlined />
                      {Math.floor(viewingOrder.estimatedDuration / 60)}小时{viewingOrder.estimatedDuration % 60}分钟
                    </Space>
                  </Descriptions.Item>
                  <Descriptions.Item label="任务描述" span={2}>
                    {viewingOrder.description}
                  </Descriptions.Item>
                  <Descriptions.Item label="所需技能" span={2}>
                    {viewingOrder.requiredSkills.join('、')}
                  </Descriptions.Item>
                  <Descriptions.Item label="指派船只">
                    {viewingOrder.assignedBoatName || '-'}
                  </Descriptions.Item>
                  <Descriptions.Item label="创建日期">{viewingOrder.date}</Descriptions.Item>
                </Descriptions>

                <Divider style={{ margin: '16px 0' }} />

                <Descriptions bordered column={2} size="small" title="作业人员">
                  {viewingOrder.assignedTechnicians.length > 0 ? (
                    viewingOrder.assignedTechnicians.map((techId) => {
                      const tech = technicians.find((t) => t.id === techId)
                      return tech ? (
                        <Descriptions.Item key={techId} label={tech.name} span={2}>
                          <Tag color="blue">{tech.skillLevel === 'expert' ? '专家' : tech.skillLevel === 'senior' ? '高级' : tech.skillLevel === 'intermediate' ? '中级' : '初级'}</Tag>
                          {tech.specialties.join('、')}
                        </Descriptions.Item>
                      ) : null
                    })
                  ) : (
                    <Descriptions.Item label="暂无" span={2}>
                      -
                    </Descriptions.Item>
                  )}
                </Descriptions>

                <Divider style={{ margin: '16px 0' }} />

                <Descriptions bordered column={2} size="small" title="所需备件">
                  {viewingOrder.requiredParts.length > 0 ? (
                    viewingOrder.requiredParts.map((part, idx) => {
                      const partInfo = spareParts.find((p) => p.id === part.partId)
                      return (
                        <Descriptions.Item key={idx} label={part.partName} span={2}>
                          数量: {part.quantity} {partInfo?.unit || ''}
                          {part.quantity > 0 && <Tag color="orange">需领用</Tag>}
                        </Descriptions.Item>
                      )
                    })
                  ) : (
                    <Descriptions.Item label="无" span={2}>
                      无需备件
                    </Descriptions.Item>
                  )}
                </Descriptions>

                {viewingOrder.actualPartsUsed && viewingOrder.actualPartsUsed.length > 0 && (
                  <>
                    <Divider style={{ margin: '16px 0' }} />
                    <Descriptions bordered column={2} size="small" title="实际使用备件">
                      {viewingOrder.actualPartsUsed.map((part, idx) => (
                        <Descriptions.Item key={idx} label={part.partName} span={2}>
                          数量: {part.quantity}
                        </Descriptions.Item>
                      ))}
                    </Descriptions>
                  </>
                )}
              </Col>

              <Col span={10}>
                <Card title="作业时间线" size="small" style={{ marginBottom: 16 }}>
                  <Timeline items={getTimeLineEvents(viewingOrder)} />
                </Card>

                {viewingOrder.checkInLocation && (
                  <Card title="定位信息" size="small">
                    <Descriptions bordered column={1} size="small">
                      <Descriptions.Item label="登机位置">
                        <Space>
                          <EnvironmentOutlined style={{ color: '#52c41a' }} />
                          {viewingOrder.checkInLocation.lat.toFixed(4)},{' '}
                          {viewingOrder.checkInLocation.lng.toFixed(4)}
                        </Space>
                      </Descriptions.Item>
                      {viewingOrder.checkOutLocation && (
                        <Descriptions.Item label="离机位置">
                          <Space>
                            <EnvironmentOutlined style={{ color: '#ff4d4f' }} />
                            {viewingOrder.checkOutLocation.lat.toFixed(4)},{' '}
                            {viewingOrder.checkOutLocation.lng.toFixed(4)}
                          </Space>
                        </Descriptions.Item>
                      )}
                    </Descriptions>
                  </Card>
                )}
              </Col>
            </Row>
          </div>
        )}
      </Modal>

      <Modal
        title="标记工单完成"
        open={isCompleteOpen}
        onOk={handleCompleteSubmit}
        onCancel={() => setIsCompleteOpen(false)}
        width={500}
        destroyOnClose
      >
        {completingOrder && (
          <div>
            <Descriptions bordered column={1} size="small" style={{ marginBottom: 16 }}>
              <Descriptions.Item label="工单编号">{completingOrder.id}</Descriptions.Item>
              <Descriptions.Item label="风机编号">{completingOrder.turbineNumber}</Descriptions.Item>
              <Descriptions.Item label="任务类型">{completingOrder.taskType}</Descriptions.Item>
            </Descriptions>
            <Form form={form} layout="vertical">
              <Form.Item name="notes" label="作业备注">
                <TextArea rows={4} placeholder="请输入作业完成情况、发现问题等备注信息" />
              </Form.Item>
              <Form.Item name="useParts" label="备件使用" valuePropName="checked" initialValue={false}>
                <Select mode="multiple" placeholder="选择使用的备件">
                  {completingOrder.requiredParts
                    .filter((p) => p.quantity > 0)
                    .map((part) => (
                      <Option key={part.partId} value={part.partId}>
                        {part.partName} x{part.quantity}
                      </Option>
                    ))}
                </Select>
              </Form.Item>
            </Form>
          </div>
        )}
      </Modal>
    </div>
  )
}

export default WorkOrderManagement
