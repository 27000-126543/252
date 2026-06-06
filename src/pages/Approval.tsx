import { useState, useMemo, useEffect } from 'react'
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
  Checkbox,
  Radio,
  Tooltip,
  Statistic,
} from 'antd'
import {
  EyeOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  ClockCircleOutlined,
  UserOutlined,
  FileTextOutlined,
  ToolOutlined,
  AppstoreOutlined,
  FilterOutlined,
  HistoryOutlined,
  CheckSquareOutlined,
  SwapOutlined,
} from '@ant-design/icons'
import { useAppStore } from '../store/useAppStore'
import type { WorkOrder, WorkOrderStatus } from '../types'
import dayjs from 'dayjs'

const { TextArea } = Input
const { Option } = Select
const { TabPane } = Tabs

const Approval = () => {
  const workOrders = useAppStore((state) => state.workOrders)
  const technicians = useAppStore((state) => state.technicians)
  const spareParts = useAppStore((state) => state.spareParts)
  const approveWorkOrder = useAppStore((state) => state.approveWorkOrder)
  const updateWorkOrder = useAppStore((state) => state.updateWorkOrder)
  const currentUser = useAppStore((state) => state.currentUser)

  const [isDetailOpen, setIsDetailOpen] = useState(false)
  const [isApprovalOpen, setIsApprovalOpen] = useState(false)
  const [viewingOrder, setViewingOrder] = useState<WorkOrder | null>(null)
  const [approvingOrder, setApprovingOrder] = useState<WorkOrder | null>(null)
  const [activeTab, setActiveTab] = useState<string>('pending')
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([])
  const [batchApprovalType, setBatchApprovalType] = useState<'approve' | 'reject'>('approve')
  const [form] = Form.useForm()
  const [batchForm] = Form.useForm()
  const [simulateData, setSimulateData] = useState(false)

  useEffect(() => {
    if (!simulateData) return
    const interval = setInterval(() => {
      const random = Math.random()
      if (random > 0.95) {
        message.info('收到新的审批申请')
      }
    }, 10000)
    return () => clearInterval(interval)
  }, [simulateData])

  useEffect(() => {
    setSimulateData(true)
  }, [])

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
      adjusting: { color: 'purple', text: '调整待批' },
    }
    const info = statusMap[status]
    return <Tag color={info.color}>{info.text}</Tag>
  }

  const getTaskTypeIcon = (type: string) => {
    if (type.includes('维修')) return <ToolOutlined style={{ color: '#ff4d4f' }} />
    if (type.includes('维护')) return <AppstoreOutlined style={{ color: '#1890ff' }} />
    if (type.includes('排查')) return <EyeOutlined style={{ color: '#fa8c16' }} />
    if (type.includes('调整')) return <SwapOutlined style={{ color: '#722ed1' }} />
    return <FileTextOutlined style={{ color: '#52c41a' }} />
  }

  const pendingOrders = useMemo(() => workOrders.filter((o) => o.status === 'pending'), [workOrders])
  const adjustingOrders = useMemo(() => workOrders.filter((o) => o.status === 'adjusting'), [workOrders])
  const approvedOrders = useMemo(() => workOrders.filter((o) => o.status === 'approved'), [workOrders])
  const rejectedOrders = useMemo(() => workOrders.filter((o) => o.status === 'rejected'), [workOrders])
  const historyOrders = useMemo(() => workOrders.filter((o) => o.approvedAt || o.status === 'rejected'), [workOrders])

  const filteredOrders = useMemo(() => {
    switch (activeTab) {
      case 'pending':
        return pendingOrders
      case 'adjusting':
        return adjustingOrders
      case 'approved':
        return approvedOrders
      case 'rejected':
        return rejectedOrders
      case 'history':
        return historyOrders
      default:
        return workOrders
    }
  }, [activeTab, pendingOrders, adjustingOrders, approvedOrders, rejectedOrders, historyOrders, workOrders])

  const handleViewDetail = (order: WorkOrder) => {
    setViewingOrder(order)
    setIsDetailOpen(true)
  }

  const handleApproval = (order: WorkOrder, type: 'approve' | 'reject') => {
    setApprovingOrder(order)
    setBatchApprovalType(type)
    form.resetFields()
    setIsApprovalOpen(true)
  }

  const handleApprovalSubmit = () => {
    form.validateFields().then((values) => {
      if (approvingOrder) {
        approveWorkOrder(approvingOrder.id, batchApprovalType === 'approve', values.reason)
        message.success(batchApprovalType === 'approve' ? '工单已批准' : '工单已拒绝')
        setIsApprovalOpen(false)
        setSelectedRowKeys([])
      }
    })
  }

  const handleBatchApproval = () => {
    if (selectedRowKeys.length === 0) {
      message.warning('请先选择要审批的工单')
      return
    }
    Modal.confirm({
      title: `批量${batchApprovalType === 'approve' ? '批准' : '拒绝'}`,
      content: `确定${batchApprovalType === 'approve' ? '批准' : '拒绝'}选中的 ${selectedRowKeys.length} 条工单吗？`,
      onOk: () => {
        selectedRowKeys.forEach((key) => {
          approveWorkOrder(key as string, batchApprovalType === 'approve')
        })
        message.success(`批量${batchApprovalType === 'approve' ? '批准' : '拒绝'}成功`)
        setSelectedRowKeys([])
      },
    })
  }

  const handleAdjustmentApproval = (order: WorkOrder, approved: boolean) => {
    Modal.confirm({
      title: approved ? '批准调整申请' : '拒绝调整申请',
      content: (
        <div>
          <p>工单编号：{order.id}</p>
          <p>调整申请：{order.adjustmentRequest || '无'}</p>
        </div>
      ),
      onOk: () => {
        updateWorkOrder({
          ...order,
          status: approved ? 'inProgress' : 'inProgress',
          adjustmentApproved: approved,
          approvedBy: currentUser.name,
          approvedAt: new Date().toISOString(),
        })
        message.success(approved ? '调整申请已批准' : '调整申请已拒绝')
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
      title: '创建时间',
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 150,
      render: (time: string) => dayjs(time).format('YYYY-MM-DD HH:mm'),
    },
    {
      title: '操作',
      key: 'action',
      width: 240,
      fixed: 'right' as const,
      render: (_: unknown, record: WorkOrder) => (
        <Space>
          <Button type="link" icon={<EyeOutlined />} onClick={() => handleViewDetail(record)}>
            详情
          </Button>
          {record.status === 'pending' && (
            <>
              <Button type="link" icon={<CheckCircleOutlined />} style={{ color: '#52c41a' }} onClick={() => handleApproval(record, 'approve')}>
                批准
              </Button>
              <Button type="link" icon={<CloseCircleOutlined />} style={{ color: '#ff4d4f' }} onClick={() => handleApproval(record, 'reject')}>
                拒绝
              </Button>
            </>
          )}
          {record.status === 'adjusting' && (
            <>
              <Button type="link" icon={<CheckCircleOutlined />} style={{ color: '#52c41a' }} onClick={() => handleAdjustmentApproval(record, true)}>
                批准调整
              </Button>
              <Button type="link" icon={<CloseCircleOutlined />} style={{ color: '#ff4d4f' }} onClick={() => handleAdjustmentApproval(record, false)}>
                拒绝调整
              </Button>
            </>
          )}
        </Space>
      ),
    },
  ]

  const historyColumns = [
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
      dataIndex: 'taskType',
      key: 'taskType',
      width: 120,
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status: WorkOrderStatus) => getStatusTag(status),
    },
    {
      title: '审批人',
      dataIndex: 'approvedBy',
      key: 'approvedBy',
      width: 100,
      render: (name?: string) => name || '-',
    },
    {
      title: '审批时间',
      dataIndex: 'approvedAt',
      key: 'approvedAt',
      width: 150,
      render: (time?: string) => time ? dayjs(time).format('YYYY-MM-DD HH:mm') : '-',
    },
    {
      title: '操作',
      key: 'action',
      width: 80,
      render: (_: unknown, record: WorkOrder) => (
        <Button type="link" icon={<EyeOutlined />} onClick={() => handleViewDetail(record)}>
          详情
        </Button>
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
        color: order.status === 'rejected' ? 'red' : 'green',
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
    if (order.endTime) {
      events.push({
        color: 'green',
        children: (
          <div>
            <p style={{ margin: 0, fontWeight: 500 }}>作业完成</p>
            <p style={{ margin: 0, color: '#999', fontSize: 12 }}>
              {dayjs(order.endTime).format('YYYY-MM-DD HH:mm')}
            </p>
          </div>
        ),
      })
    }
    return events
  }

  const rowSelection = {
    selectedRowKeys,
    onChange: (newSelectedRowKeys: React.Key[]) => {
      setSelectedRowKeys(newSelectedRowKeys)
    },
    getCheckboxProps: (record: WorkOrder) => ({
      disabled: record.status !== 'pending' && record.status !== 'adjusting',
    }),
  }

  return (
    <div>
      <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
        <Col span={6}>
          <Card>
            <Statistic
              title="待审批工单"
              value={pendingOrders.length}
              prefix={<ClockCircleOutlined style={{ color: '#faad14' }} />}
              valueStyle={{ color: '#faad14' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="调整待审批"
              value={adjustingOrders.length}
              prefix={<SwapOutlined style={{ color: '#722ed1' }} />}
              valueStyle={{ color: '#722ed1' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="今日已批准"
              value={approvedOrders.filter((o) => dayjs(o.approvedAt).isSame(dayjs(), 'day')).length}
              prefix={<CheckCircleOutlined style={{ color: '#52c41a' }} />}
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="今日已拒绝"
              value={rejectedOrders.filter((o) => dayjs(o.approvedAt).isSame(dayjs(), 'day')).length}
              prefix={<CloseCircleOutlined style={{ color: '#ff4d4f' }} />}
              valueStyle={{ color: '#ff4d4f' }}
            />
          </Card>
        </Col>
      </Row>

      <Card
        title="审批中心"
        extra={
          <Space>
            {selectedRowKeys.length > 0 && (
              <Space>
                <Radio.Group value={batchApprovalType} onChange={(e) => setBatchApprovalType(e.target.value)}>
                  <Radio.Button value="approve">批量批准</Radio.Button>
                  <Radio.Button value="reject">批量拒绝</Radio.Button>
                </Radio.Group>
                <Button type="primary" icon={<CheckSquareOutlined />} onClick={handleBatchApproval}>
                  执行 ({selectedRowKeys.length})
                </Button>
              </Space>
            )}
            <FilterOutlined />
            <span style={{ color: '#666' }}>共 {filteredOrders.length} 条记录</span>
          </Space>
        }
      >
        <Tabs activeKey={activeTab} onChange={setActiveTab}>
          <TabPane
            tab={
              <span>
                待审批 <Badge count={pendingOrders.length} style={{ backgroundColor: '#faad14' }} />
              </span>
            }
            key="pending"
          />
          <TabPane
            tab={
              <span>
                调整申请 <Badge count={adjustingOrders.length} style={{ backgroundColor: '#722ed1' }} />
              </span>
            }
            key="adjusting"
          />
          <TabPane
            tab={
              <span>
                已批准 <Badge count={approvedOrders.length} style={{ backgroundColor: '#52c41a' }} />
              </span>
            }
            key="approved"
          />
          <TabPane
            tab={
              <span>
                已拒绝 <Badge count={rejectedOrders.length} style={{ backgroundColor: '#ff4d4f' }} />
              </span>
            }
            key="rejected"
          />
          <TabPane
            tab={
              <span>
                <HistoryOutlined /> 审批历史
              </span>
            }
            key="history"
          />
        </Tabs>

        <Table
          rowSelection={activeTab === 'pending' || activeTab === 'adjusting' ? rowSelection : undefined}
          columns={activeTab === 'history' ? historyColumns : columns}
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
                  {viewingOrder.adjustmentRequest && (
                    <Descriptions.Item label="调整申请" span={2}>
                      <Tag color="purple">调整申请</Tag>
                      {viewingOrder.adjustmentRequest}
                    </Descriptions.Item>
                  )}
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
              </Col>

              <Col span={10}>
                <Card title="审批时间线" size="small">
                  <Timeline items={getTimeLineEvents(viewingOrder)} />
                </Card>
              </Col>
            </Row>
          </div>
        )}
      </Modal>

      <Modal
        title={batchApprovalType === 'approve' ? '批准工单' : '拒绝工单'}
        open={isApprovalOpen}
        onOk={handleApprovalSubmit}
        onCancel={() => setIsApprovalOpen(false)}
        okText={batchApprovalType === 'approve' ? '确认批准' : '确认拒绝'}
        okButtonProps={{ danger: batchApprovalType === 'reject' }}
        width={500}
        destroyOnClose
      >
        {approvingOrder && (
          <div>
            <Descriptions bordered column={1} size="small" style={{ marginBottom: 16 }}>
              <Descriptions.Item label="工单编号">{approvingOrder.id}</Descriptions.Item>
              <Descriptions.Item label="风机编号">{approvingOrder.turbineNumber}</Descriptions.Item>
              <Descriptions.Item label="任务类型">{approvingOrder.taskType}</Descriptions.Item>
              <Descriptions.Item label="优先级">{getPriorityTag(approvingOrder.priority)}</Descriptions.Item>
            </Descriptions>
            <Form form={form} layout="vertical">
              <Form.Item
                name="reason"
                label={batchApprovalType === 'approve' ? '审批意见（选填）' : '拒绝原因'}
                rules={batchApprovalType === 'reject' ? [{ required: true, message: '请填写拒绝原因' }] : []}
              >
                <TextArea rows={4} placeholder={batchApprovalType === 'approve' ? '请输入审批意见' : '请填写拒绝原因'} />
              </Form.Item>
            </Form>
          </div>
        )}
      </Modal>
    </div>
  )
}

export default Approval
