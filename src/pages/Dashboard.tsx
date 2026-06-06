import { Row, Col, Card, Statistic, List, Tag, Progress } from 'antd'
import {
  ThunderboltOutlined,
  ShopOutlined,
  TeamOutlined,
  WarningOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  RocketOutlined,
  EnvironmentOutlined,
} from '@ant-design/icons'
import ReactECharts from 'echarts-for-react'
import { useAppStore } from '../store/useAppStore'
import dayjs from 'dayjs'

const Dashboard = () => {
  const turbines = useAppStore((state) => state.turbines)
  const boats = useAppStore((state) => state.boats)
  const technicians = useAppStore((state) => state.technicians)
  const workOrders = useAppStore((state) => state.workOrders)
  const weatherForecast = useAppStore((state) => state.weatherForecast)
  const alerts = useAppStore((state) => state.alerts)

  const normalTurbines = turbines.filter((t) => t.status === 'normal').length
  const errorTurbines = turbines.filter(
    (t) => t.status === 'error' || t.status === 'warning'
  ).length
  const maintenanceTurbines = turbines.filter(
    (t) => t.status === 'maintenance'
  ).length
  const workingBoats = boats.filter((b) => b.status === 'working').length
  const onDutyTechs = technicians.filter((t) => t.status === 'onDuty').length
  const pendingOrders = workOrders.filter((o) => o.status === 'pending').length
  const inProgressOrders = workOrders.filter(
    (o) => o.status === 'inProgress'
  ).length
  const todayWeather = weatherForecast[0]

  const powerOption = {
    tooltip: {
      trigger: 'axis',
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true,
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: Array.from({ length: 24 }, (_, i) => `${i}:00`),
    },
    yAxis: {
      type: 'value',
      name: 'MW',
    },
    series: [
      {
        name: '实际发电量',
        type: 'line',
        smooth: true,
        areaStyle: {},
        data: Array.from({ length: 24 }, () => 200 + Math.random() * 100),
      },
      {
        name: '理论发电量',
        type: 'line',
        smooth: true,
        data: Array.from({ length: 24 }, () => 250 + Math.random() * 80),
      },
    ],
  }

  const statusOption = {
    tooltip: {
      trigger: 'item',
    },
    legend: {
      orient: 'vertical',
      left: 'left',
    },
    series: [
      {
        name: '风机状态',
        type: 'pie',
        radius: ['40%', '70%'],
        avoidLabelOverlap: false,
        itemStyle: {
          borderRadius: 10,
          borderColor: '#fff',
          borderWidth: 2,
        },
        label: {
          show: false,
          position: 'center',
        },
        emphasis: {
          label: {
            show: true,
            fontSize: 20,
            fontWeight: 'bold',
          },
        },
        data: [
          { value: normalTurbines, name: '正常运行', itemStyle: { color: '#52c41a' } },
          { value: errorTurbines, name: '故障告警', itemStyle: { color: '#ff4d4f' } },
          { value: maintenanceTurbines, name: '维护中', itemStyle: { color: '#1890ff' } },
        ],
      },
    ],
  }

  const recentOrders = workOrders.slice(0, 5)

  const getStatusTag = (status: string) => {
    const statusMap: Record<string, { color: string; text: string }> = {
      pending: { color: 'gold', text: '待审批' },
      approved: { color: 'blue', text: '已批准' },
      inProgress: { color: 'processing', text: '进行中' },
      completed: { color: 'green', text: '已完成' },
      rejected: { color: 'red', text: '已拒绝' },
    }
    const info = statusMap[status] || { color: 'default', text: status }
    return <Tag color={info.color}>{info.text}</Tag>
  }

  return (
    <div>
      <Row gutter={[16, 16]}>
      <Col span={6}>
        <Card>
          <Statistic
          title="风机总数"
          value={turbines.length}
          prefix={<ThunderboltOutlined style={{ color: '#1890ff' }} />}
          valueStyle={{ color: '#1890ff' }}
          />
          <div style={{ marginTop: 8, fontSize: 12 }}>
            <Tag color="green">正常: {normalTurbines}</Tag>
            <Tag color="red">故障: {errorTurbines}</Tag>
            <Tag color="blue">维护: {maintenanceTurbines}</Tag>
          </div>
        </Card>
      </Col>
      <Col span={6}>
        <Card>
          <Statistic
          title="运维船只"
          value={workingBoats}
          suffix={`/ ${boats.length}`}
          prefix={<ShopOutlined style={{ color: '#722ed1' }} />}
          valueStyle={{ color: '#722ed1' }}
          />
          <Progress
          percent={Math.round((workingBoats / boats.length) * 100)}
          size="small"
          style={{ marginTop: 8 }}
          />
        </Card>
      </Col>
      <Col span={6}>
        <Card>
          <Statistic
          title="值班人员"
          value={onDutyTechs}
          suffix={`/ ${technicians.length}`}
          prefix={<TeamOutlined style={{ color: '#52c41a' }} />}
          valueStyle={{ color: '#52c41a' }}
          />
          <Progress
          percent={Math.round((onDutyTechs / technicians.length) * 100)}
          size="small"
          status="active"
          style={{ marginTop: 8 }}
          />
        </Card>
      </Col>
      <Col span={6}>
        <Card>
          <Statistic
          title="待处理任务"
          value={pendingOrders + inProgressOrders}
          prefix={<WarningOutlined style={{ color: '#faad14' }} />}
          valueStyle={{ color: '#faad14' }}
          />
          <div style={{ marginTop: 8, fontSize: 12 }}>
            <Tag color="gold">待审批: {pendingOrders}</Tag>
            <Tag color="processing">进行中: {inProgressOrders}</Tag>
          </div>
        </Card>
      </Col>
    </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
      <Col span={16}>
        <Card title="今日发电量趋势" extra={<Tag color="blue">实时</Tag>}>
          <ReactECharts option={powerOption} style={{ height: 300 }} />
        </Card>
      </Col>
      <Col span={8}>
        <Card title="风机状态分布">
          <ReactECharts option={statusOption} style={{ height: 300 }} />
        </Card>
      </Col>
    </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
      <Col span={12}>
        <Card
          title="今日天气海况"
          extra={
            <Tag color={todayWeather?.waveHeight <= 2 ? 'green' : 'orange'}>
              {todayWeather?.waveHeight <= 2 ? '适宜作业' : '谨慎作业'}
            </Tag>
          }
        >
          <Row gutter={16}>
            <Col span={12}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
                <EnvironmentOutlined style={{ fontSize: 20, color: '#1890ff' }} />
                <span>风速: {todayWeather?.windSpeed.toFixed(1)} m/s</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <RocketOutlined style={{ fontSize: 20, color: '#722ed1' }} />
                <span>浪高: {todayWeather?.waveHeight.toFixed(2)} m</span>
              </div>
            </Col>
            <Col span={12}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
                <Eye style={{ fontSize: 20, color: '#52c41a' }} />
                <span>能见度: {todayWeather?.visibility.toFixed(1)} km</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Thermometer style={{ fontSize: 20, color: '#fa8c16' }} />
                <span>气温: {todayWeather?.temperature.toFixed(1)}°C</span>
              </div>
            </Col>
          </Row>
        </Card>
      </Col>
      <Col span={12}>
        <Card
          title="最近工单列表"
          extra={<a href="#/workorders">查看全部</a>}
        >
          <List
            dataSource={recentOrders}
            renderItem={(item) => (
              <List.Item
                actions={[getStatusTag(item.status)]}
              >
                <List.Item.Meta
                  avatar={
                    item.priority === 'urgent' ? (
                      <WarningOutlined style={{ color: '#ff4d4f', fontSize: 20 }} />
                    ) : item.priority === 'high' ? (
                      <ClockCircleOutlined style={{ color: '#faad14', fontSize: 20 }} />
                    ) : (
                      <CheckCircleOutlined style={{ color: '#52c41a', fontSize: 20 }} />
                    )
                  }
                  title={`${item.turbineNumber} - ${item.taskType}`}
                  description={
                    <div>
                      <div>{item.description}</div>
                      <div style={{ fontSize: 12, color: '#999', marginTop: 4 }}>
                        创建时间: {dayjs(item.createdAt).format('MM-DD HH:mm')}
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
    </div>
  )
}

const Eye = ({ style }: { style?: React.CSSProperties }) => <svg viewBox="64 64 896 896" width="1em" height="1em" fill="currentColor" style={style}><path d="M942.2 486.2C847.4 286.5 704.1 167 512 167c-192.1 0-335.4 119.5-430.2 319.2a66.6 66.6 0 0 0 0 53.6C176.6 737.5 319.9 857 512 857c192.1 0 335.4-119.5 430.2-319.2a66.6 66.6 0 0 0 0-53.6zM512 787c-147.6 0-267.1-88.9-349.7-246 82.5-157.1 202.1-246 349.7-246s267.1 88.9 349.7 246c-82.5 157.1-202.1 246-349.7 246z"></path><path d="M512 279c-127.3 0-231 103.7-231 231s103.7 231 231 231 231-103.7 231-231-103.7-231-231-231zm0 384c-84.3 0-153-68.7-153-153s68.7-153 153-153 153 68.7 153 153-68.7 153-153 153z"></path></svg>;
const Thermometer = ({ style }: { style?: React.CSSProperties }) => <svg viewBox="64 64 896 896" width="1em" height="1em" fill="currentColor" style={style}><path d="M716 448V184c0-110.5-89.5-200-200-200S316 73.5 316 184v264c-38.7 27.6-64 73.4-64 124 0 83.9 68.1 152 152 152s152-68.1 152-152c0-50.6-25.3-96.4-64-124zM516 184c0-55.2 44.8-100 100-100s100 44.8 100 100v246.6l33 23.4c19.4 13.8 32 36.2 32 61 0 44.2-35.8 80-80 80s-80-35.8-80-80 12.6-33.6 32-55.4 32-61V184h-84z"></path></svg>;

export default Dashboard
