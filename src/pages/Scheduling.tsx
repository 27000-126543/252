import { useState, useMemo } from 'react'
import {
  Card,
  Row,
  Col,
  Tag,
  Table,
  Button,
  Space,
  Modal,
  Form,
  Select,
  message,
  Descriptions,
  Statistic,
  Divider,
  List,
} from 'antd'
import {
  CloudOutlined,
  SafetyCertificateOutlined,
  WarningOutlined,
  StopOutlined,
  RiseOutlined,
  FallOutlined,
  ThunderboltOutlined,
  ScheduleOutlined,
  EditOutlined,
  CheckOutlined,
  CloseOutlined,
  EnvironmentOutlined,
} from '@ant-design/icons'
import { useAppStore } from '../store/useAppStore'
import type { WorkOrder, WeatherForecast, Boat, Technician } from '../types'
import dayjs from 'dayjs'

const { Option } = Select

const Scheduling = () => {
  const weatherForecast = useAppStore((state) => state.weatherForecast)
  const workOrders = useAppStore((state) => state.workOrders)
  const boats = useAppStore((state) => state.boats)
  const technicians = useAppStore((state) => state.technicians)
  const generateDailyWorkOrders = useAppStore((state) => state.generateDailyWorkOrders)
  const addWorkOrder = useAppStore((state) => state.addWorkOrder)
  const updateWorkOrder = useAppStore((state) => state.updateWorkOrder)
  const approveWorkOrder = useAppStore((state) => state.approveWorkOrder)

  const [isEditOpen, setIsEditOpen] = useState(false)
  const [editingOrder, setEditingOrder] = useState<WorkOrder | null>(null)
  const [generatedOrders, setGeneratedOrders] = useState<WorkOrder[]>([])
  const [form] = Form.useForm()

  const today = dayjs().format('YYYY-MM-DD')
  const todayWeather = weatherForecast.find((w) => w.date === today) || weatherForecast[0]

  const getWorkStatus = (waveHeight: number) => {
    if (waveHeight <= 2) {
      return {
        color: 'green',
        text: '适宜作业',
        icon: <SafetyCertificateOutlined />,
      }
    }
    if (waveHeight <= 3) {
      return {
        color: 'orange',
        text: '谨慎作业',
        icon: <WarningOutlined />,
      }
    }
    return {
      color: 'red',
      text: '禁止作业',
      icon: <StopOutlined />,
    }
  }

  const getWindDirection = (degree: number) => {
    const directions = ['北', '东北', '东', '东南', '南', '西南', '西', '西北']
    const index = Math.round(degree / 45) % 8
    return directions[index]
  }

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

  const getStatusTag = (status: WorkOrder['status']) => {
    const statusMap = {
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

  const safeWorkWindows = useMemo(() => {
    if (!todayWeather) return []
    const windows: string[] = []
    if (todayWeather.waveHeight <= 2) {
      const highTides = todayWeather.tideLevels.filter((t) => t.type === 'high')
      highTides.forEach((tide) => {
        const hour = parseInt(tide.time.split(':')[0])
        if (hour >= 6 && hour <= 18) {
          windows.push(`${tide.time} 前后2小时 (高潮窗口)`)
        }
      })
      if (windows.length === 0) {
        windows.push('08:00 - 16:00 (白天作业窗口)')
      }
    }
    return windows
  }, [todayWeather])

  const todayOrders = useMemo(() => {
    return workOrders.filter((o) => o.date === today)
  }, [workOrders, today])

  const idleBoats = useMemo(() => {
    return boats.filter((b) => b.status === 'idle')
  }, [boats])

  const availableTechs = useMemo(() => {
    return technicians.filter((t) => t.status === 'available')
  }, [technicians])

  const handleGenerateOrders = () => {
    if (!todayWeather || todayWeather.waveHeight > 2) {
      Modal.confirm({
        title: '天气条件不佳',
        content: '今日浪高超过2米，不建议出海作业。是否仍要生成作业计划？',
        okText: '继续生成',
        cancelText: '取消',
        onOk: () => {
          const orders = generateDailyWorkOrders()
          setGeneratedOrders(orders)
          if (orders.length > 0) {
            message.success(`已生成 ${orders.length} 个作业计划`)
          } else {
            message.info('暂无可生成的作业计划')
          }
        },
      })
      return
    }

    const orders = generateDailyWorkOrders()
    setGeneratedOrders(orders)
    if (orders.length > 0) {
      message.success(`已生成 ${orders.length} 个作业计划`)
    } else {
      message.info('暂无可生成的作业计划')
    }
  }

  const handleConfirmGenerated = () => {
    generatedOrders.forEach((order) => {
      addWorkOrder(order)
    })
    message.success(`已确认 ${generatedOrders.length} 个作业计划`)
    setGeneratedOrders([])
  }

  const handleEdit = (order: WorkOrder) => {
    setEditingOrder(order)
    form.setFieldsValue({
      assignedBoatId: order.assignedBoatId,
      assignedTechnicians: order.assignedTechnicians,
      priority: order.priority,
      estimatedDuration: order.estimatedDuration,
    })
    setIsEditOpen(true)
  }

  const handleEditSubmit = () => {
    form.validateFields().then((values) => {
      if (editingOrder) {
        const selectedBoat = boats.find((b) => b.id === values.assignedBoatId)
        updateWorkOrder({
          ...editingOrder,
          ...values,
          assignedBoatName: selectedBoat?.name || editingOrder.assignedBoatName,
          status: 'adjusting',
        })
        message.success('作业计划已更新')
        setIsEditOpen(false)
      }
    })
  }

  const handleApprove = (id: string) => {
    Modal.confirm({
      title: '确认批准',
      content: '确定批准该作业计划吗？',
      onOk: () => {
        approveWorkOrder(id, true)
        message.success('作业计划已批准')
      },
    })
  }

  const handleReject = (id: string) => {
    Modal.confirm({
      title: '拒绝作业计划',
      content: '请输入拒绝原因：',
      okText: '确认拒绝',
      cancelText: '取消',
      onOk: () => {
        approveWorkOrder(id, false, '调度员审核拒绝')
        message.success('作业计划已拒绝')
      },
    })
  }

  const columns = [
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
      title: '任务类型',
      dataIndex: 'taskType',
      key: 'taskType',
      width: 100,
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
      render: (status: WorkOrder['status']) => getStatusTag(status),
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
        return names.length > 0 ? names.join('、') : '-'
      },
    },
    {
      title: '预计时长',
      dataIndex: 'estimatedDuration',
      key: 'estimatedDuration',
      width: 100,
      render: (duration: number) => `${Math.floor(duration / 60)}小时${duration % 60}分钟`,
    },
    {
      title: '操作',
      key: 'action',
      width: 200,
      fixed: 'right' as const,
      render: (_: unknown, record: WorkOrder) => (
        <Space>
          <Button type="link" icon={<EditOutlined />} onClick={() => handleEdit(record)}>
            调整
          </Button>
          {record.status === 'pending' && (
            <>
              <Button type="link" icon={<CheckOutlined />} onClick={() => handleApprove(record.id)}>
                批准
              </Button>
              <Button type="link" danger icon={<CloseOutlined />} onClick={() => handleReject(record.id)}>
                拒绝
              </Button>
            </>
          )}
        </Space>
      ),
    },
  ]

  const displayOrders = generatedOrders.length > 0 ? generatedOrders : todayOrders

  return (
    <div>
      <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
        <Col span={6}>
          <Card>
            <Statistic
              title="今日海况评估"
              value={todayWeather ? getWorkStatus(todayWeather.waveHeight).text : '-'}
              valueStyle={{
                color: todayWeather
                  ? getWorkStatus(todayWeather.waveHeight).color === 'green'
                    ? '#3f8600'
                    : getWorkStatus(todayWeather.waveHeight).color === 'orange'
                    ? '#fa8c16'
                    : '#cf1322'
                  : '#999',
                fontSize: 20,
              }}
              prefix={todayWeather ? getWorkStatus(todayWeather.waveHeight).icon : <SafetyCertificateOutlined />}
            />
            <div style={{ marginTop: 8, fontSize: 12, color: '#999' }}>
              浪高: {todayWeather?.waveHeight.toFixed(1) || '-'} 米
            </div>
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="今日风速"
              value={todayWeather?.windSpeed.toFixed(1) || '-'}
              suffix="m/s"
              prefix={<EnvironmentOutlined style={{ color: '#722ed1' }} />}
              valueStyle={{ color: '#722ed1' }}
            />
            <div style={{ marginTop: 8, fontSize: 12, color: '#999' }}>
              {todayWeather ? `${getWindDirection(todayWeather.windDirection)}风` : '-'}
            </div>
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="今日气温"
              value={todayWeather?.temperature.toFixed(1) || '-'}
              suffix="°C"
              prefix={<CloudOutlined style={{ color: '#1890ff' }} />}
              valueStyle={{ color: '#fa8c16' }}
            />
            <div style={{ marginTop: 8, fontSize: 12, color: '#999' }}>
              能见度: {todayWeather?.visibility.toFixed(1) || '-'} km
            </div>
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="今日作业计划"
              value={displayOrders.length}
              suffix="个"
              prefix={<ScheduleOutlined style={{ color: '#1890ff' }} />}
              valueStyle={{ color: '#1890ff' }}
            />
            <div style={{ marginTop: 8, fontSize: 12, color: '#999' }}>
              空闲船只: {idleBoats.length} 艘 | 可用人员: {availableTechs.length} 人
            </div>
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
        <Col span={12}>
          <Card title="安全作业窗口" size="small">
            {safeWorkWindows.length > 0 ? (
              <List
                size="small"
                dataSource={safeWorkWindows}
                renderItem={(item) => (
                  <List.Item>
                    <Space>
                      <ThunderboltOutlined style={{ color: '#52c41a' }} />
                      {item}
                    </Space>
                  </List.Item>
                )}
              />
            ) : (
              <div style={{ color: '#999', textAlign: 'center', padding: '20px 0' }}>
                <StopOutlined style={{ fontSize: 24, color: '#ff4d4f' }} />
                <div style={{ marginTop: 8 }}>今日天气条件不适宜出海作业</div>
              </div>
            )}
          </Card>
        </Col>
        <Col span={12}>
          <Card title="今日潮汐信息" size="small">
            {todayWeather && (
              <Row gutter={[8, 8]}>
                {todayWeather.tideLevels.map((tide, idx) => (
                  <Col span={12} key={idx}>
                    <Tag icon={tide.type === 'high' ? <RiseOutlined /> : <FallOutlined />} color={tide.type === 'high' ? 'blue' : 'cyan'}>
                      {tide.type === 'high' ? '高潮' : '低潮'} {tide.time} - {tide.height.toFixed(1)}米
                    </Tag>
                  </Col>
                ))}
              </Row>
            )}
          </Card>
        </Col>
      </Row>

      <Card
        title="每日作业计划"
        extra={
          <Space>
            {generatedOrders.length > 0 && (
              <Button type="primary" onClick={handleConfirmGenerated}>
                确认生成
              </Button>
            )}
            <Button type="primary" icon={<ThunderboltOutlined />} onClick={handleGenerateOrders}>
              一键生成每日计划
            </Button>
          </Space>
        }
      >
        <Table
          columns={columns}
          dataSource={displayOrders}
          rowKey="id"
          scroll={{ x: 1200 }}
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total) => `共 ${total} 个作业计划`,
          }}
          expandable={{
            expandedRowRender: (record) => (
              <Descriptions size="small" column={2} style={{ padding: '0 20px' }}>
                <Descriptions.Item label="任务描述">{record.description}</Descriptions.Item>
                <Descriptions.Item label="所需技能">{record.requiredSkills.join('、')}</Descriptions.Item>
                <Descriptions.Item label="创建人">{record.createdBy}</Descriptions.Item>
                <Descriptions.Item label="创建时间">{dayjs(record.createdAt).format('YYYY-MM-DD HH:mm')}</Descriptions.Item>
                {record.checkInLocation && (
                  <Descriptions.Item label="签到位置" span={2}>
                    <EnvironmentOutlined /> {record.checkInLocation.lat.toFixed(4)}, {record.checkInLocation.lng.toFixed(4)}
                  </Descriptions.Item>
                )}
              </Descriptions>
            ),
          }}
        />
      </Card>

      <Modal
        title="调整作业计划"
        open={isEditOpen}
        onOk={handleEditSubmit}
        onCancel={() => setIsEditOpen(false)}
        width={600}
        destroyOnClose
      >
        {editingOrder && (
          <Form form={form} layout="vertical">
            <Descriptions bordered column={1} size="small" style={{ marginBottom: 16 }}>
              <Descriptions.Item label="工单编号">{editingOrder.id}</Descriptions.Item>
              <Descriptions.Item label="风机编号">{editingOrder.turbineNumber}</Descriptions.Item>
              <Descriptions.Item label="任务类型">{editingOrder.taskType}</Descriptions.Item>
              <Descriptions.Item label="任务描述">{editingOrder.description}</Descriptions.Item>
            </Descriptions>
            <Divider style={{ margin: '12px 0' }} />
            <Form.Item name="priority" label="优先级" rules={[{ required: true }]}>
              <Select>
                <Option value="low">低</Option>
                <Option value="medium">中</Option>
                <Option value="high">高</Option>
                <Option value="urgent">紧急</Option>
              </Select>
            </Form.Item>
            <Form.Item name="assignedBoatId" label="指派船只">
              <Select placeholder="请选择船只">
                {boats.map((boat) => (
                  <Option key={boat.id} value={boat.id} disabled={boat.status !== 'idle' && boat.id !== editingOrder.assignedBoatId}>
                    {boat.name} ({boat.status === 'idle' ? '空闲' : boat.status === 'working' ? '作业中' : '维护中'})
                  </Option>
                ))}
              </Select>
            </Form.Item>
            <Form.Item name="assignedTechnicians" label="指派人员">
              <Select mode="multiple" placeholder="请选择作业人员" maxTagCount={3}>
                {technicians.map((tech) => (
                  <Option key={tech.id} value={tech.id} disabled={tech.status !== 'available' && !editingOrder.assignedTechnicians.includes(tech.id)}>
                    {tech.name} - {tech.skillLevel === 'expert' ? '专家' : tech.skillLevel === 'senior' ? '高级' : tech.skillLevel === 'intermediate' ? '中级' : '初级'}
                    {tech.status !== 'available' && ` (${tech.status === 'onDuty' ? '执勤中' : '休假'})`}
                  </Option>
                ))}
              </Select>
            </Form.Item>
            <Form.Item name="estimatedDuration" label="预计时长(分钟)" rules={[{ required: true }]}>
              <Select>
                <Option value={60}>1小时</Option>
                <Option value={120}>2小时</Option>
                <Option value={180}>3小时</Option>
                <Option value={240}>4小时</Option>
                <Option value={300}>5小时</Option>
                <Option value={360}>6小时</Option>
              </Select>
            </Form.Item>
          </Form>
        )}
      </Modal>
    </div>
  )
}

export default Scheduling
