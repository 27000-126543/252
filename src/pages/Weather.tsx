import { useState } from 'react'
import {
  Card,
  Row,
  Col,
  Tag,
  Table,
  Space,
  Descriptions,
  Modal,
} from 'antd'
import {
  CloudOutlined,
  SunOutlined,
  EyeOutlined,
  RiseOutlined,
  FallOutlined,
  SafetyCertificateOutlined,
  WarningOutlined,
  StopOutlined,
  EnvironmentOutlined,
} from '@ant-design/icons'
import { useAppStore } from '../store/useAppStore'
import type { WeatherForecast } from '../types'
import dayjs from 'dayjs'

const Weather = () => {
  const weatherForecast = useAppStore((state) => state.weatherForecast)
  const [isDetailOpen, setIsDetailOpen] = useState(false)
  const [viewingWeather, setViewingWeather] = useState<WeatherForecast | null>(null)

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

  const handleViewDetail = (weather: WeatherForecast) => {
    setViewingWeather(weather)
    setIsDetailOpen(true)
  }

  const columns = [
    {
      title: '日期',
      dataIndex: 'date',
      key: 'date',
      width: 130,
      render: (date: string) => {
        const d = dayjs(date)
        return (
          <div>
            <div style={{ fontWeight: 500 }}>{d.format('MM-DD')}</div>
            <div style={{ color: '#999', fontSize: 12 }}>
              {['周日', '周一', '周二', '周三', '周四', '周五', '周六'][d.day()]}
            </div>
          </div>
        )
      },
    },
    {
      title: '天气',
      key: 'weather',
      width: 100,
      render: () => (
        <div style={{ textAlign: 'center' }}>
          <SunOutlined style={{ fontSize: 28, color: '#faad14' }} />
          <div style={{ fontSize: 12, marginTop: 4 }}>晴</div>
        </div>
      ),
    },
    {
      title: '气温',
      dataIndex: 'temperature',
      key: 'temperature',
      width: 100,
      render: (val: number) => (
        <Space>
          <CloudOutlined style={{ color: '#1890ff' }} />
          <span>{val.toFixed(1)} °C</span>
        </Space>
      ),
    },
    {
      title: '风速',
      key: 'wind',
      width: 150,
      render: (_: unknown, record: WeatherForecast) => (
        <div>
          <Space>
            <EnvironmentOutlined style={{ color: '#52c41a' }} />
            <span>{record.windSpeed.toFixed(1)} m/s</span>
          </Space>
          <div style={{ fontSize: 12, color: '#999', marginTop: 4 }}>
            {getWindDirection(record.windDirection)}风
          </div>
        </div>
      ),
    },
    {
      title: '浪高',
      dataIndex: 'waveHeight',
      key: 'waveHeight',
      width: 120,
      render: (val: number) => `${val.toFixed(1)} 米`,
    },
    {
      title: '能见度',
      key: 'visibility',
      dataIndex: 'visibility',
      width: 120,
      render: (val: number) => (
        <Space>
          <EyeOutlined style={{ color: '#722ed1' }} />
          <span>{val.toFixed(1)} km</span>
        </Space>
      ),
    },
    {
      title: '作业建议',
      key: 'status',
      width: 120,
      render: (_: unknown, record: WeatherForecast) => {
        const status = getWorkStatus(record.waveHeight)
        return (
          <Tag icon={status.icon} color={status.color}>
            {status.text}
          </Tag>
        )
      },
    },
    {
      title: '潮汐信息',
      key: 'tide',
      width: 200,
      render: (_: unknown, record: WeatherForecast) => {
        const highTides = record.tideLevels.filter((t) => t.type === 'high')
        return (
          <div style={{ fontSize: 12 }}>
            {highTides.slice(0, 2).map((tide, idx) => (
              <div key={idx} style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>
                  <RiseOutlined style={{ color: '#1890ff' }} /> {tide.time}
                </span>
                <span>{tide.height.toFixed(1)}m</span>
              </div>
            ))}
          </div>
        )
      },
    },
  ]

  const suitableDays = weatherForecast.filter((w) => w.waveHeight <= 2).length

  return (
    <div>
      <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
        <Col span={6}>
          <Card>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 14, color: '#666', marginBottom: 8 }}>未来7天适宜作业</div>
              <div style={{ fontSize: 32, fontWeight: 600, color: '#52c41a' }}>
                {suitableDays} <span style={{ fontSize: 16 }}>天</span>
              </div>
            </div>
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 14, color: '#666', marginBottom: 8 }}>今日浪高</div>
              <div style={{ fontSize: 32, fontWeight: 600, color: '#1890ff' }}>
                {weatherForecast[0]?.waveHeight.toFixed(1) || '-'} <span style={{ fontSize: 16 }}>米</span>
              </div>
              <div style={{ marginTop: 8 }}>
                <Tag
                  icon={getWorkStatus(weatherForecast[0]?.waveHeight || 0).icon}
                  color={getWorkStatus(weatherForecast[0]?.waveHeight || 0).color}
                >
                  {getWorkStatus(weatherForecast[0]?.waveHeight || 0).text}
                </Tag>
              </div>
            </div>
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 14, color: '#666', marginBottom: 8 }}>今日气温</div>
              <div style={{ fontSize: 32, fontWeight: 600, color: '#fa8c16' }}>
                {weatherForecast[0]?.temperature.toFixed(1) || '-'} <span style={{ fontSize: 16 }}>°C</span>
              </div>
            </div>
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 14, color: '#666', marginBottom: 8 }}>今日风速</div>
              <div style={{ fontSize: 32, fontWeight: 600, color: '#722ed1' }}>
                {weatherForecast[0]?.windSpeed.toFixed(1) || '-'} <span style={{ fontSize: 16 }}>m/s</span>
              </div>
            </div>
          </Card>
        </Col>
      </Row>

      <Card title="未来7天天气预报">
        <Table
          columns={columns}
          dataSource={weatherForecast}
          rowKey="date"
          onRow={(record) => ({
            onClick: () => handleViewDetail(record),
            style: { cursor: 'pointer' },
          })}
          pagination={false}
        />
      </Card>

      <Modal
        title="天气详情"
        open={isDetailOpen}
        onCancel={() => setIsDetailOpen(false)}
        footer={null}
        width={700}
        destroyOnClose
      >
        {viewingWeather && (
          <div>
            <Descriptions bordered column={2} style={{ marginBottom: 16 }}>
              <Descriptions.Item label="日期">
                {dayjs(viewingWeather.date).format('YYYY年MM月DD日')}
              </Descriptions.Item>
              <Descriptions.Item label="星期">
                {['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'][dayjs(viewingWeather.date).day()]}
              </Descriptions.Item>
              <Descriptions.Item label="气温">
                {viewingWeather.temperature.toFixed(1)} °C
              </Descriptions.Item>
              <Descriptions.Item label="风速">
                {viewingWeather.windSpeed.toFixed(1)} m/s
              </Descriptions.Item>
              <Descriptions.Item label="风向">
                {getWindDirection(viewingWeather.windDirection)} ({viewingWeather.windDirection.toFixed(0)}°)
              </Descriptions.Item>
              <Descriptions.Item label="浪高">
                {viewingWeather.waveHeight.toFixed(1)} 米
              </Descriptions.Item>
              <Descriptions.Item label="能见度">
                {viewingWeather.visibility.toFixed(1)} km
              </Descriptions.Item>
              <Descriptions.Item label="作业建议">
                <Tag
                  icon={getWorkStatus(viewingWeather.waveHeight).icon}
                  color={getWorkStatus(viewingWeather.waveHeight).color}
                >
                  {getWorkStatus(viewingWeather.waveHeight).text}
                </Tag>
              </Descriptions.Item>
            </Descriptions>

            <Card title="潮汐信息" size="small">
              <Table
                size="small"
                pagination={false}
                dataSource={viewingWeather.tideLevels}
                rowKey={(record, idx) => `${record.time}-${idx}`}
                columns={[
                  {
                    title: '类型',
                    key: 'type',
                    width: 100,
                    render: (_: unknown, record) => (
                      <Tag icon={record.type === 'high' ? <RiseOutlined /> : <FallOutlined />} color={record.type === 'high' ? 'blue' : 'cyan'}>
                        {record.type === 'high' ? '高潮' : '低潮'}
                      </Tag>
                    ),
                  },
                  {
                    title: '时间',
                    dataIndex: 'time',
                    key: 'time',
                  },
                  {
                    title: '潮高',
                    key: 'height',
                    render: (_: unknown, record) => `${record.height.toFixed(2)} 米`,
                  },
                ]}
              />
            </Card>
          </div>
        )}
      </Modal>
    </div>
  )
}

export default Weather
