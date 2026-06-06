import { useState, useEffect, useMemo } from 'react'
import {
  Card,
  Table,
  Button,
  Space,
  Tag,
  Modal,
  message,
  Descriptions,
  Tabs,
  Badge,
  Divider,
  Timeline,
  Row,
  Col,
  List,
  Avatar,
  Statistic,
  Progress,
  Tooltip,
  Alert as AntAlert,
} from 'antd'
import {
  EyeOutlined,
  EnvironmentOutlined,
  ClockCircleOutlined,
  UserOutlined,
  FileTextOutlined,
  WarningOutlined,
  SafetyOutlined,
  AlertOutlined,
  ShopOutlined,
  CarOutlined,
  CheckCircleOutlined,
  ExclamationCircleOutlined,
  BellOutlined,
  RadarChartOutlined,
  TeamOutlined,
} from '@ant-design/icons'
import { useAppStore } from '../store/useAppStore'
import type { WorkOrder, Alert, SparePart, Boat } from '../types'
import dayjs from 'dayjs'
import relativeTime from 'dayjs/plugin/relativeTime'

dayjs.extend(relativeTime)

const { TabPane } = Tabs

const Monitoring = () => {
  const workOrders = useAppStore((state) => state.workOrders)
  const technicians = useAppStore((state) => state.technicians)
  const boats = useAppStore((state) => state.boats)
  const spareParts = useAppStore((state) => state.spareParts)
  const alerts = useAppStore((state) => state.alerts)
  const addAlert = useAppStore((state) => state.addAlert)
  const updateSparePart = useAppStore((state) => state.updateSparePart)
  const updateWorkOrder = useAppStore((state) => state.updateWorkOrder)

  const [isDetailOpen, setIsDetailOpen] = useState(false)
  const [viewingOrder, setViewingOrder] = useState<WorkOrder | null>(null)
  const [activeTab, setActiveTab] = useState<string>('inProgress')
  const [currentTime, setCurrentTime] = useState(new Date())
  const [simulatedWorkOrders, setSimulatedWorkOrders] = useState<WorkOrder[]>(workOrders)
  const [simulatedAlerts, setSimulatedAlerts] = useState<Alert[]>(alerts)

  const inProgressOrders = useMemo(() => 
    simulatedWorkOrders.filter((o) => o.status === 'inProgress'),
    [simulatedWorkOrders]
  )

  const lowStockParts = useMemo(() => 
    spareParts.filter((p) => p.quantity <= p.safeStock),
    [spareParts]
  )

  const workingBoats = useMemo(() => 
    boats.filter((b) => b.status === 'working'),
    [boats]
  )

  const onDutyTechs = useMemo(() => 
    technicians.filter((t) => t.status === 'onDuty'),
    [technicians]
  )

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date())
    }, 1000)
    return () => clearInterval(timer)
  }, [])

  useEffect(() => {
    const interval = setInterval(() => {
      setSimulatedWorkOrders((prev) => {
        const updated = prev.map((order) => {
          if (order.status === 'inProgress' && order.startTime) {
            const elapsed = dayjs().diff(dayjs(order.startTime), 'minute')
            if (elapsed > order.estimatedDuration * 1.5 && Math.random() > 0.7) {
              const newAlert: Alert = {
                id: `alert-${Date.now()}`,
                type: 'overtime',
                level: 'danger',
                title: '作业超时预警',
                message: `工单 ${order.id} 已超时 ${Math.round(elapsed - order.estimatedDuration)} 分钟，请注意人员安全`,
                timestamp: new Date().toISOString(),
                read: false,
                relatedId: order.id,
              }
              setSimulatedAlerts((prevAlerts) => [newAlert, ...prevAlerts])
              addAlert(newAlert)
              message.warning(newAlert.message)
            }
          }
          return order
        })
        return updated
      })

      if (Math.random() > 0.9) {
        const alertTypes = [
          { type: 'safety' as const, level: 'warning' as const, title: '安全预警', message: '检测到风速突增，请注意作业安全' },
          { type: 'weather' as const, level: 'warning' as const, title: '天气预警', message: '预计30分钟后有雷雨，请及时撤离' },
          { type: 'system' as const, level: 'info' as const, title: '系统通知', message: '船只位置数据已更新' },
        ]
        const randomAlert = alertTypes[Math.floor(Math.random() * alertTypes.length)]
        const newAlert: Alert = {
          id: `alert-${Date.now()}`,
          ...randomAlert,
          timestamp: new Date().toISOString(),
          read: false,
        }
        setSimulatedAlerts((prev) => [newAlert, ...prev.slice(0, 19)])
        addAlert(newAlert)
      }

      if (Math.random() > 0.95) {
        const randomPart = spareParts[Math.floor(Math.random() * spareParts.length)]
        if (randomPart.quantity > 0) {
          const newQuantity = Math.max(0, randomPart.quantity - Math.floor(Math.random() * 3))
          updateSparePart({ ...randomPart, quantity: newQuantity })
          if (newQuantity <= randomPart.safeStock) {
            const newAlert: Alert = {
              id: `alert-${Date.now()}`,
              type: 'inventory',
              level: 'warning',
              title: '库存预警',
              message: `${randomPart.name} 库存不足（当前${newQuantity}${randomPart.unit}，安全库存${randomPart.safeStock}${randomPart.unit}）`,
              timestamp: new Date().toISOString(),
              read: false,
              relatedId: randomPart.id,
            }
            setSimulatedAlerts((prev) => [newAlert, ...prev.slice(0, 19)])
            addAlert(newAlert)
          }
        }
      }
    }, 8000)

    return () => clearInterval(interval)
  }, [addAlert, spareParts, updateSparePart])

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

  const getAlertIcon = (type: Alert['type']) => {
    const iconMap = {
      overtime: <ClockCircleOutlined />,
      safety: <SafetyOutlined />,
      weather: <WarningOutlined />,
      inventory: <ShopOutlined />,
      system: <BellOutlined />,
    }
    return iconMap[type]
  }

  const getAlertLevelTag = (level: Alert['level']) => {
    const levelMap = {
      info: { color: 'blue', text: '信息' },
      warning: { color: 'orange', text: '警告' },
      danger: { color: 'red', text: '危险' },
    }
    const info = levelMap[level]
    return <Tag color={info.color}>{info.text}</Tag>
  }

  const getProgressColor = (percent: number) => {
    if (percent < 50) return '#52c41a'
    if (percent < 80) return '#faad14'
    return '#ff4d4f'
  }

  const handleViewDetail = (order: WorkOrder) => {
    setViewingOrder(order)
    setIsDetailOpen(true)
  }

  const handleEmergencyRescue = (order: WorkOrder) => {
    Modal.confirm({
      title: '启动应急救援',
      icon: <ExclamationCircleOutlined style={{ color: '#ff4d4f' }} />,
      content: (
        <div>
          <p>确定要对工单 {order.id} 启动应急救援吗？</p>
          <p style={{ color: '#ff4d4f' }}>此操作将通知应急小组并调派救援船只。</p>
        </div>
      ),
      okText: '确认启动',
      okButtonProps: { danger: true },
      cancelText: '取消',
      onOk: () => {
        const newAlert: Alert = {
          id: `alert-${Date.now()}`,
          type: 'safety',
          level: 'danger',
          title: '应急救援已启动',
          message: `工单 ${order.id} 应急救援已启动，救援船只正在前往现场`,
          timestamp: new Date().toISOString(),
          read: false,
          relatedId: order.id,
        }
        setSimulatedAlerts((prev) => [newAlert, ...prev])
        addAlert(newAlert)
        message.success('应急救援已启动，已通知应急小组')
      },
    })
  }

  const getWorkProgress = (order: WorkOrder) => {
    if (!order.startTime) return 0
    const elapsed = dayjs().diff(dayjs(order.startTime), 'minute')
    const progress = Math.min(100, Math.round((elapsed / order.estimatedDuration) * 100))
    return progress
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
      dataIndex: 'taskType',
      key: 'taskType',
      width: 120,
    },
    {
      title: '优先级',
      dataIndex: 'priority',
      key: 'priority',
      width: 80,
      render: (priority: WorkOrder['priority']) => getPriorityTag(priority),
    },
    {
      title: '作业进度',
      key: 'progress',
      width: 150,
      render: (_: unknown, record: WorkOrder) => {
        const progress = getWorkProgress(record)
        return (
          <Tooltip title={`预计时长: ${Math.floor(record.estimatedDuration / 60)}h ${record.estimatedDuration % 60}m`}>
            <Progress
              percent={progress}
              size="small"
              strokeColor={getProgressColor(progress)}
              status={progress >= 100 ? 'exception' : 'active'}
            />
          </Tooltip>
        )
      },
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
      title: '船只',
      dataIndex: 'assignedBoatName',
      key: 'assignedBoatName',
      width: 100,
      render: (name?: string) => name || '-',
    },
    {
      title: '开始时间',
      dataIndex: 'startTime',
      key: 'startTime',
      width: 150,
      render: (time?: string) => time ? dayjs(time).format('HH:mm:ss') : '-',
    },
    {
      title: '登机时间',
      dataIndex: 'boardTime',
      key: 'boardTime',
      width: 150,
      render: (time?: string) => time ? dayjs(time).format('HH:mm:ss') : '未登机',
    },
    {
      title: '操作',
      key: 'action',
      width: 200,
      fixed: 'right' as const,
      render: (_: unknown, record: WorkOrder) => {
        const progress = getWorkProgress(record)
        const isOvertime = progress >= 100
        return (
          <Space>
            <Button type="link" icon={<EyeOutlined />} onClick={() => handleViewDetail(record)}>
              详情
            </Button>
            {isOvertime && (
              <Button
                type="link"
                danger
                icon={<AlertOutlined />}
                onClick={() => handleEmergencyRescue(record)}
              >
                应急救援
              </Button>
            )}
          </Space>
        )
      },
    },
  ]

  const personnelColumns = [
    {
      title: '人员姓名',
      key: 'name',
      width: 120,
      render: (_: unknown, record: WorkOrder) => {
        const names = record.assignedTechnicians
          .map((id) => technicians.find((t) => t.id === id)?.name)
          .filter(Boolean)
        return names.join('、')
      },
    },
    {
      title: '工单编号',
      dataIndex: 'id',
      key: 'id',
      width: 160,
    },
    {
      title: '风机编号',
      dataIndex: 'turbineNumber',
      key: 'turbineNumber',
      width: 100,
    },
    {
      title: '登机时间',
      dataIndex: 'boardTime',
      key: 'boardTime',
      width: 150,
      render: (time?: string) => time ? (
        <Space>
          <CheckCircleOutlined style={{ color: '#52c41a' }} />
          {dayjs(time).format('YYYY-MM-DD HH:mm')}
        </Space>
      ) : (
        <Space>
          <ClockCircleOutlined style={{ color: '#faad14' }} />
          未登机
        </Space>
      ),
    },
    {
      title: '登机位置',
      key: 'checkInLocation',
      width: 200,
      render: (_: unknown, record: WorkOrder) => {
        if (record.checkInLocation) {
          return (
            <Space>
              <EnvironmentOutlined style={{ color: '#1890ff' }} />
              {record.checkInLocation.lat.toFixed(4)}, {record.checkInLocation.lng.toFixed(4)}
            </Space>
          )
        }
        return '-'
      },
    },
    {
      title: '离机时间',
      dataIndex: 'leaveTime',
      key: 'leaveTime',
      width: 150,
      render: (time?: string) => time ? (
        <Space>
          <CheckCircleOutlined style={{ color: '#52c41a' }} />
          {dayjs(time).format('YYYY-MM-DD HH:mm')}
        </Space>
      ) : (
        <Space>
          <ClockCircleOutlined style={{ color: '#1890ff' }} />
          作业中
        </Space>
      ),
    },
    {
      title: '工作时长',
      key: 'duration',
      width: 120,
      render: (_: unknown, record: WorkOrder) => {
        if (record.boardTime) {
          const endTime = record.leaveTime ? dayjs(record.leaveTime) : dayjs()
          const duration = endTime.diff(dayjs(record.boardTime), 'minute')
          const hours = Math.floor(duration / 60)
          const mins = duration % 60
          return `${hours}h ${mins}m`
        }
        return '-'
      },
    },
  ]

  const getTimeLineEvents = (order: WorkOrder) => {
    const events = []
    if (order.startTime) {
      events.push({
        color: 'blue',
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
        color: 'green',
        children: (
          <div>
            <p style={{ margin: 0, fontWeight: 500 }}>人员登机</p>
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
    if (order.leaveTime) {
      events.push({
        color: 'green',
        children: (
          <div>
            <p style={{ margin: 0, fontWeight: 500 }}>人员离机</p>
            <p style={{ margin: 0, color: '#999', fontSize: 12 }}>
              {dayjs(order.leaveTime).format('YYYY-MM-DD HH:mm')}
            </p>
            {order.checkOutLocation && (
              <p style={{ margin: 0, color: '#ff4d4f', fontSize: 12 }}>
                <EnvironmentOutlined /> {order.checkOutLocation.lat.toFixed(4)},{' '}
                {order.checkOutLocation.lng.toFixed(4)}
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
          </div>
        ),
      })
    }
    const progress = getWorkProgress(order)
    if (progress >= 100 && !order.endTime) {
      events.push({
        color: 'red',
        children: (
          <div>
            <p style={{ margin: 0, fontWeight: 500, color: '#ff4d4f' }}>作业超时</p>
            <p style={{ margin: 0, color: '#ff4d4f', fontSize: 12 }}>
              已超时 {Math.round(progress - 100)}%，请注意安全
            </p>
          </div>
        ),
      })
    }
    return events
  }

  return (
    <div>
      <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
        <Col span={6}>
          <Card>
            <Statistic
              title="进行中作业"
              value={inProgressOrders.length}
              prefix={<RadarChartOutlined style={{ color: '#1890ff' }} />}
              valueStyle={{ color: '#1890ff' }}
              suffix={<Badge status="processing" text="实时" />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="作业船只"
              value={workingBoats.length}
              prefix={<CarOutlined style={{ color: '#722ed1' }} />}
              valueStyle={{ color: '#722ed1' }}
              suffix={`/ ${boats.length}`}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="在岗人员"
              value={onDutyTechs.length}
              prefix={<TeamOutlined style={{ color: '#52c41a' }} />}
              valueStyle={{ color: '#52c41a' }}
              suffix={`/ ${technicians.length}`}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="未读告警"
              value={simulatedAlerts.filter((a) => !a.read).length}
              prefix={<BellOutlined style={{ color: '#ff4d4f' }} />}
              valueStyle={{ color: '#ff4d4f' }}
            />
          </Card>
        </Col>
      </Row>

      {lowStockParts.length > 0 && (
        <AntAlert
          message="库存预警"
          description={
            <div>
              以下备件库存低于安全库存：
              <Space wrap style={{ marginLeft: 8 }}>
                {lowStockParts.map((part) => (
                  <Tag key={part.id} color="orange">
                    {part.name}: {part.quantity}/{part.safeStock} {part.unit}
                  </Tag>
                ))}
              </Space>
            </div>
          }
          type="warning"
          showIcon
          closable
          style={{ marginBottom: 16 }}
        />
      )}

      <Row gutter={[16, 16]}>
        <Col span={16}>
          <Card
            title="作业实时监控"
            extra={
              <Space>
                <Badge status="processing" text="实时更新" />
                <span style={{ color: '#666' }}>{dayjs(currentTime).format('YYYY-MM-DD HH:mm:ss')}</span>
              </Space>
            }
          >
            <Tabs activeKey={activeTab} onChange={setActiveTab}>
              <TabPane
                tab={
                  <span>
                    进行中 <Badge count={inProgressOrders.length} style={{ backgroundColor: '#1890ff' }} />
                  </span>
                }
                key="inProgress"
              />
              <TabPane tab="人员登机记录" key="personnel" />
            </Tabs>

            <Table
              columns={activeTab === 'inProgress' ? columns : personnelColumns}
              dataSource={activeTab === 'inProgress' ? inProgressOrders : simulatedWorkOrders.filter((o) => o.boardTime || o.leaveTime)}
              rowKey="id"
              scroll={{ x: 1400 }}
              pagination={{
                pageSize: 8,
                showSizeChanger: true,
                showQuickJumper: true,
                showTotal: (total) => `共 ${total} 条记录`,
              }}
            />
          </Card>
        </Col>

        <Col span={8}>
          <Card
            title="实时告警"
            extra={
              <Badge
                count={simulatedAlerts.filter((a) => !a.read).length}
                style={{ backgroundColor: '#ff4d4f' }}
              />
            }
            style={{ marginBottom: 16 }}
          >
            <List
              dataSource={simulatedAlerts.slice(0, 10)}
              renderItem={(item) => (
                <List.Item
                  style={{
                    padding: '12px 0',
                    borderBottom: '1px solid #f0f0f0',
                    opacity: item.read ? 0.6 : 1,
                  }}
                >
                  <List.Item.Meta
                    avatar={
                      <Avatar
                        style={{
                          backgroundColor:
                            item.level === 'danger'
                              ? '#ff4d4f'
                              : item.level === 'warning'
                              ? '#faad14'
                              : '#1890ff',
                        }}
                        icon={getAlertIcon(item.type)}
                      />
                    }
                    title={
                      <Space>
                        <span style={{ fontWeight: 500 }}>{item.title}</span>
                        {getAlertLevelTag(item.level)}
                      </Space>
                    }
                    description={
                      <div>
                        <div>{item.message}</div>
                        <div style={{ fontSize: 12, color: '#999', marginTop: 4 }}>
                          {dayjs(item.timestamp).fromNow()}
                        </div>
                      </div>
                    }
                  />
                </List.Item>
              )}
            />
          </Card>

          <Card title="船只实时位置">
            <List
              dataSource={workingBoats}
              renderItem={(boat: Boat) => (
                <List.Item>
                  <List.Item.Meta
                    avatar={<Avatar icon={<CarOutlined />} style={{ backgroundColor: '#1890ff' }} />}
                    title={
                      <Space>
                        {boat.name}
                        <Tag color="blue">{boat.number}</Tag>
                      </Space>
                    }
                    description={
                      <div>
                        <div>
                          <EnvironmentOutlined style={{ marginRight: 4 }} />
                          {boat.currentLocation.lat.toFixed(4)}, {boat.currentLocation.lng.toFixed(4)}
                        </div>
                        <div style={{ fontSize: 12, color: '#999', marginTop: 4 }}>
                          船员: {boat.crew.join('、')}
                        </div>
                      </div>
                    }
                  />
                </List.Item>
              )}
            />
          </Card>
        </Col>
      </Row>

      <Modal
        title="作业详情"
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
                  <Descriptions.Item label="任务类型">{viewingOrder.taskType}</Descriptions.Item>
                  <Descriptions.Item label="优先级">{getPriorityTag(viewingOrder.priority)}</Descriptions.Item>
                  <Descriptions.Item label="作业进度" span={2}>
                    <Progress
                      percent={getWorkProgress(viewingOrder)}
                      strokeColor={getProgressColor(getWorkProgress(viewingOrder))}
                      status={getWorkProgress(viewingOrder) >= 100 ? 'exception' : 'active'}
                    />
                  </Descriptions.Item>
                  <Descriptions.Item label="任务描述" span={2}>
                    {viewingOrder.description}
                  </Descriptions.Item>
                  <Descriptions.Item label="指派船只">
                    {viewingOrder.assignedBoatName || '-'}
                  </Descriptions.Item>
                  <Descriptions.Item label="开始时间">
                    {viewingOrder.startTime ? dayjs(viewingOrder.startTime).format('YYYY-MM-DD HH:mm') : '-'}
                  </Descriptions.Item>
                </Descriptions>

                <Divider style={{ margin: '16px 0' }} />

                <Descriptions bordered column={2} size="small" title="人员定位">
                  <Descriptions.Item label="作业人员" span={2}>
                    {viewingOrder.assignedTechnicians.map((techId) => {
                      const tech = technicians.find((t) => t.id === techId)
                      return tech ? (
                        <Tag key={techId} icon={<UserOutlined />} style={{ marginBottom: 4 }}>
                          {tech.name}
                        </Tag>
                      ) : null
                    })}
                  </Descriptions.Item>
                  <Descriptions.Item label="登机时间">
                    {viewingOrder.boardTime ? dayjs(viewingOrder.boardTime).format('HH:mm:ss') : '未登机'}
                  </Descriptions.Item>
                  <Descriptions.Item label="登机位置">
                    {viewingOrder.checkInLocation ? (
                      <Space>
                        <EnvironmentOutlined style={{ color: '#52c41a' }} />
                        {viewingOrder.checkInLocation.lat.toFixed(4)},{' '}
                        {viewingOrder.checkInLocation.lng.toFixed(4)}
                      </Space>
                    ) : '-'}
                  </Descriptions.Item>
                  <Descriptions.Item label="离机时间">
                    {viewingOrder.leaveTime ? dayjs(viewingOrder.leaveTime).format('HH:mm:ss') : '作业中'}
                  </Descriptions.Item>
                  <Descriptions.Item label="离机位置">
                    {viewingOrder.checkOutLocation ? (
                      <Space>
                        <EnvironmentOutlined style={{ color: '#ff4d4f' }} />
                        {viewingOrder.checkOutLocation.lat.toFixed(4)},{' '}
                        {viewingOrder.checkOutLocation.lng.toFixed(4)}
                      </Space>
                    ) : '-'}
                  </Descriptions.Item>
                  <Descriptions.Item label="已工作时长" span={2}>
                    {viewingOrder.boardTime ? (
                      <span style={{ color: getWorkProgress(viewingOrder) >= 100 ? '#ff4d4f' : '#52c41a', fontWeight: 500 }}>
                        {Math.floor(dayjs().diff(dayjs(viewingOrder.boardTime), 'minute') / 60)}小时{' '}
                        {dayjs().diff(dayjs(viewingOrder.boardTime), 'minute') % 60}分钟
                      </span>
                    ) : '-'}
                  </Descriptions.Item>
                </Descriptions>
              </Col>

              <Col span={10}>
                <Card title="作业时间线" size="small" style={{ marginBottom: 16 }}>
                  <Timeline items={getTimeLineEvents(viewingOrder)} />
                </Card>

                {getWorkProgress(viewingOrder) >= 100 && (
                  <Button
                    type="primary"
                    danger
                    block
                    icon={<AlertOutlined />}
                    onClick={() => handleEmergencyRescue(viewingOrder)}
                  >
                    启动应急救援
                  </Button>
                )}
              </Col>
            </Row>
          </div>
        )}
      </Modal>
    </div>
  )
}

export default Monitoring
