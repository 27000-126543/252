import { useState, useEffect } from 'react'
import {
  Card,
  Row,
  Col,
  Tag,
  Space,
  Button,
  Tooltip,
  Popover,
  List,
  Badge,
  Statistic,
} from 'antd'
import {
  EnvironmentOutlined,
  ThunderboltOutlined,
  ShopOutlined,
  PlayCircleOutlined,
  PauseCircleOutlined,
  ReloadOutlined,
  FireOutlined,
} from '@ant-design/icons'
import { MapContainer, TileLayer, Marker, Popup, Polyline, CircleMarker } from 'react-leaflet'
import L from 'leaflet'
import { useAppStore } from '../store/useAppStore'
import type { Turbine, Boat, RoutePoint } from '../types'
import dayjs from 'dayjs'

const center: [number, number] = [30.5, 122.2]

const createTurbineIcon = (status: string) => {
  const colorMap: Record<string, string> = {
    normal: '#52c41a',
    warning: '#faad14',
    error: '#ff4d4f',
    maintenance: '#1890ff',
  }
  const color = colorMap[status] || '#999'
  
  return L.divIcon({
    className: 'custom-marker',
    html: `<div style="
      width: 28px;
      height: 28px;
      border-radius: 50%;
      background: ${color};
      border: 3px solid white;
      box-shadow: 0 2px 8px rgba(0,0,0,0.3);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 10px;
      font-weight: bold;
      color: white;
    ">
      <svg viewBox="0 0 24 24" fill="currentColor" width="16" height="16">
        <path d="M12 2L8 8h8l-4-6zm0 20l4-6H8l4 6zm-8-8h6v-4H4v4zm10 0h6v-4h-6v4z"/>
      </svg>
    </div>`,
    iconSize: [28, 28],
    iconAnchor: [14, 14],
  })
}

const createBoatIcon = () => {
  return L.divIcon({
    className: 'custom-marker',
    html: `<div style="
      width: 36px;
      height: 36px;
      background: #722ed1;
      clip-path: polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%);
      border: 3px solid white;
      box-shadow: 0 2px 8px rgba(0,0,0,0.3);
      display: flex;
      align-items: center;
      justify-content: center;
      animation: pulse 2s infinite;
    ">
      <svg viewBox="0 0 24 24" fill="white" width="18" height="18">
        <path d="M20 21c-1.39 0-2.78-.47-4-1.32-2.44 1.71-5.56 1.71-8 0C6.78 20.53 5.39 21 4 21H2v2h2c1.38 0 2.74-.35 4-.99 2.52 1.29 5.48 1.29 8 0 1.26.65 2.62.99 4 .99h2v-2h-2zM3.95 19H4c1.6 0 3.02-.88 4-2 .98 1.12 2.4 2 4 2s3.02-.88 4-2c.98 1.12 2.4 2 4 2h.05l1.89-6.68c.08-.26.06-.54-.06-.78s-.34-.42-.6-.5L20 10.62V6c0-1.1-.9-2-2-2h-3V1H9v3H6c-1.1 0-2 .9-2 2v4.62l-1.29.42c-.26.08-.48.26-.6.5s-.15.52-.06.78L3.95 19z"/>
      </svg>
    </div>
    <style>
      @keyframes pulse {
        0% { transform: scale(1); }
        50% { transform: scale(1.1); }
        100% { transform: scale(1); }
      }
    </style>`,
    iconSize: [36, 36],
    iconAnchor: [18, 18],
  })
}

const MonitoringMap = () => {
  const turbines = useAppStore((state) => state.turbines)
  const boats = useAppStore((state) => state.boats)
  const routePoints = useAppStore((state) => state.routePoints)
  const addRoutePoint = useAppStore((state) => state.addRoutePoint)
  const [showHeatmap, setShowHeatmap] = useState(true)
  const [showTrails, setShowTrails] = useState(true)
  const [simulating, setSimulating] = useState(false)
  const [selectedTurbine, setSelectedTurbine] = useState<Turbine | null>(null)
  const [selectedBoat, setSelectedBoat] = useState<Boat | null>(null)

  const normalCount = turbines.filter((t) => t.status === 'normal').length
  const warningCount = turbines.filter((t) => t.status === 'warning').length
  const errorCount = turbines.filter((t) => t.status === 'error').length
  const maintenanceCount = turbines.filter((t) => t.status === 'maintenance').length
  const workingBoats = boats.filter((b) => b.status === 'working').length

  useEffect(() => {
    let interval: NodeJS.Timeout
    if (simulating) {
      interval = setInterval(() => {
        const workingBoatList = boats.filter((b) => b.status === 'working')
        if (workingBoatList.length > 0) {
          const randomBoat = workingBoatList[Math.floor(Math.random() * workingBoatList.length)]
          const lastPoint = routePoints
            .filter((p) => p.boatId === randomBoat.id)
            .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())[0]
          
          if (lastPoint) {
            const newPoint: RoutePoint = {
              lat: lastPoint.lat + (Math.random() - 0.5) * 0.005,
              lng: lastPoint.lng + (Math.random() - 0.5) * 0.005,
              timestamp: new Date().toISOString(),
              boatId: randomBoat.id,
            }
            addRoutePoint(newPoint)
          }
        }
      }, 3000)
    }
    return () => clearInterval(interval)
  }, [simulating, boats, routePoints, addRoutePoint])

  const getBoatTrail = (boatId: string): [number, number][] => {
    return routePoints
      .filter((p) => p.boatId === boatId)
      .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime())
      .map((p) => [p.lat, p.lng])
  }

  const heatmapData = routePoints.map((p) => ({
    lat: p.lat,
    lng: p.lng,
    count: 1,
  }))

  const getStatusText = (status: string) => {
    const map: Record<string, string> = {
      normal: '正常运行',
      warning: '告警',
      error: '故障',
      maintenance: '维护中',
    }
    return map[status] || status
  }

  const getStatusColor = (status: string) => {
    const map: Record<string, string> = {
      normal: 'green',
      warning: 'gold',
      error: 'red',
      maintenance: 'blue',
    }
    return map[status] || 'default'
  }

  const getBoatStatusText = (status: string) => {
    const map: Record<string, string> = {
      idle: '空闲',
      working: '作业中',
      maintenance: '维护中',
      disabled: '禁用',
    }
    return map[status] || status
  }

  const getBoatStatusColor = (status: string) => {
    const map: Record<string, string> = {
      idle: 'green',
      working: 'blue',
      maintenance: 'gold',
      disabled: 'red',
    }
    return map[status] || 'default'
  }

  return (
    <div>
      <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
        <Col span={4}>
          <Card size="small">
            <Statistic
              title="风机总数"
              value={turbines.length}
              prefix={<ThunderboltOutlined />}
              valueStyle={{ fontSize: 20 }}
            />
            <div style={{ marginTop: 8 }}>
              <Space size="small">
                <Tag color="green">正常: {normalCount}</Tag>
                <Tag color="gold">告警: {warningCount}</Tag>
              </Space>
              <Space size="small" style={{ marginTop: 4 }}>
                <Tag color="red">故障: {errorCount}</Tag>
                <Tag color="blue">维护: {maintenanceCount}</Tag>
              </Space>
            </div>
          </Card>
        </Col>
        <Col span={4}>
          <Card size="small">
            <Statistic
              title="运维船只"
              value={workingBoats}
              suffix={`/ ${boats.length}`}
              prefix={<ShopOutlined />}
              valueStyle={{ fontSize: 20, color: '#722ed1' }}
            />
            <div style={{ marginTop: 8 }}>
              <Space size="small">
                {boats.map((b) => (
                  <Tag key={b.id} color={getBoatStatusColor(b.status)}>
                    {b.name}
                  </Tag>
                ))}
              </Space>
            </div>
          </Card>
        </Col>
        <Col span={12}>
          <Card size="small">
            <Space>
              <Button
                type={simulating ? 'default' : 'primary'}
                icon={simulating ? <PauseCircleOutlined /> : <PlayCircleOutlined />}
                onClick={() => setSimulating(!simulating)}
              >
                {simulating ? '暂停模拟' : '开始模拟'}
              </Button>
              <Button
                icon={<ReloadOutlined />}
                onClick={() => window.location.reload()}
              >
                刷新
              </Button>
              <Button
                type={showHeatmap ? 'primary' : 'default'}
                icon={<FireOutlined />}
                onClick={() => setShowHeatmap(!showHeatmap)}
              >
                {showHeatmap ? '隐藏热力图' : '显示热力图'}
              </Button>
              <Button
                type={showTrails ? 'primary' : 'default'}
                onClick={() => setShowTrails(!showTrails)}
              >
                {showTrails ? '隐藏航迹' : '显示航迹'}
              </Button>
            </Space>
          </Card>
        </Col>
        <Col span={4}>
          <Card size="small">
            <Statistic
              title="图例"
              value=""
              valueStyle={{ fontSize: 0 }}
            />
            <div>
              <Space direction="vertical" size="small">
                <div>
                  <Badge color="green" text="正常运行" />
                </div>
                <div>
                  <Badge color="gold" text="告警状态" />
                </div>
                <div>
                  <Badge color="red" text="故障停机" />
                </div>
                <div>
                  <Badge color="blue" text="维护中" />
                </div>
                <div>
                  <Badge color="purple" text="运维船只" />
                </div>
              </Space>
            </div>
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]}>
        <Col span={18}>
          <Card title="海上风电场海图监控" bodyStyle={{ padding: 0 }} style={{ height: 600 }}>
            <MapContainer
              center={center}
              zoom={11}
              style={{ height: '550px', width: '100%' }}
            >
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              
              <TileLayer
                url="https://server.arcgisonline.com/ArcGIS/rest/services/Ocean/World_Ocean_Base/MapServer/tile/{z}/{y}/{x}"
                attribution='Tiles &copy; Esri'
                opacity={0.6}
              />

              {turbines.map((turbine) => (
                <Marker
                  key={turbine.id}
                  position={[turbine.location.lat, turbine.location.lng]}
                  icon={createTurbineIcon(turbine.status)}
                  eventHandlers={{
                    click: () => setSelectedTurbine(turbine),
                  }}
                >
                  <Popup>
                    <div style={{ minWidth: 200 }}>
                      <h3 style={{ margin: 0, marginBottom: 8 }}>{turbine.number}</h3>
                      <p style={{ margin: 4, fontSize: 12 }}>
                        <strong>状态:</strong>{' '}
                        <Tag color={getStatusColor(turbine.status)}>
                          {getStatusText(turbine.status)}
                        </Tag>
                      </p>
                      <p style={{ margin: 4, fontSize: 12 }}>
                        <strong>型号:</strong> {turbine.model}
                      </p>
                      <p style={{ margin: 4, fontSize: 12 }}>
                        <strong>额定功率:</strong> {turbine.ratedPower} MW
                      </p>
                      <p style={{ margin: 4, fontSize: 12 }}>
                        <strong>当前功率:</strong> {turbine.currentPower?.toFixed(2) || '-'} MW
                      </p>
                      <p style={{ margin: 4, fontSize: 12 }}>
                        <EnvironmentOutlined /> {turbine.location.lat.toFixed(4)},{' '}
                        {turbine.location.lng.toFixed(4)}
                      </p>
                    </div>
                  </Popup>
                </Marker>
              ))}

              {boats.map((boat) => (
                <Marker
                  key={boat.id}
                  position={[boat.currentLocation.lat, boat.currentLocation.lng]}
                  icon={createBoatIcon()}
                  eventHandlers={{
                    click: () => setSelectedBoat(boat),
                  }}
                >
                  <Popup>
                    <div style={{ minWidth: 180 }}>
                      <h3 style={{ margin: 0, marginBottom: 8 }}>{boat.name}</h3>
                      <p style={{ margin: 4, fontSize: 12 }}>
                        <strong>编号:</strong> {boat.number}
                      </p>
                      <p style={{ margin: 4, fontSize: 12 }}>
                        <strong>状态:</strong>{' '}
                        <Tag color={getBoatStatusColor(boat.status)}>
                          {getBoatStatusText(boat.status)}
                        </Tag>
                      </p>
                      <p style={{ margin: 4, fontSize: 12 }}>
                        <strong>容量:</strong> {boat.capacity} 人
                      </p>
                      <p style={{ margin: 4, fontSize: 12 }}>
                        <strong>航速:</strong> {boat.speed} 节
                      </p>
                      <p style={{ margin: 4, fontSize: 12 }}>
                        <strong>船员:</strong> {boat.crew.join(', ')}
                      </p>
                    </div>
                  </Popup>
                </Marker>
              ))}

              {showTrails &&
                boats.map((boat) => {
                  const trail = getBoatTrail(boat.id)
                  if (trail.length < 2) return null
                  return (
                    <Polyline
                      key={`trail-${boat.id}`}
                      positions={trail}
                      color="#722ed1"
                      weight={3}
                      opacity={0.6}
                      dashArray="10, 10"
                    />
                  )
                })}

              {showHeatmap &&
                heatmapData.map((point, index) => (
                  <CircleMarker
                    key={`heat-${index}`}
                    center={[point.lat, point.lng]}
                    radius={15}
                    pathOptions={{
                      fillColor: '#ff7875',
                      fillOpacity: 0.3,
                      stroke: false,
                    }}
                  />
                ))}
            </MapContainer>
          </Card>
        </Col>

        <Col span={6}>
          <Card
            title="风机详情"
            style={{ marginBottom: 16 }}
            size="small"
          >
            {selectedTurbine ? (
              <div>
                <p>
                  <strong>编号:</strong> {selectedTurbine.number}
                </p>
                <p>
                  <strong>名称:</strong> {selectedTurbine.name}
                </p>
                <p>
                  <strong>状态:</strong>{' '}
                  <Tag color={getStatusColor(selectedTurbine.status)}>
                    {getStatusText(selectedTurbine.status)}
                  </Tag>
                </p>
                <p>
                  <strong>型号:</strong> {selectedTurbine.model}
                </p>
                <p>
                  <strong>厂家:</strong> {selectedTurbine.manufacturer}
                </p>
                <p>
                  <strong>额定功率:</strong> {selectedTurbine.ratedPower} MW
                </p>
                <p>
                  <strong>当前功率:</strong> {selectedTurbine.currentPower?.toFixed(2) || '-'} MW
                </p>
                <p>
                  <strong>风速:</strong> {selectedTurbine.windSpeed?.toFixed(1) || '-'} m/s
                </p>
                <p>
                  <strong>温度:</strong> {selectedTurbine.temperature?.toFixed(1) || '-'} °C
                </p>
                <p>
                  <strong>安装日期:</strong> {selectedTurbine.installationDate}
                </p>
                <p>
                  <strong>上次维护:</strong> {selectedTurbine.lastMaintenanceDate || '-'}
                </p>
                <p>
                  <strong>故障记录:</strong> {selectedTurbine.faultHistory.length} 条
                </p>
              </div>
            ) : (
              <div style={{ textAlign: 'center', color: '#999', padding: 20 }}>
                点击地图上的风机查看详情
              </div>
            )}
          </Card>

          <Card
            title="船只详情"
            size="small"
          >
            {selectedBoat ? (
              <div>
                <p>
                  <strong>名称:</strong> {selectedBoat.name}
                </p>
                <p>
                  <strong>编号:</strong> {selectedBoat.number}
                </p>
                <p>
                  <strong>状态:</strong>{' '}
                  <Tag color={getBoatStatusColor(selectedBoat.status)}>
                    {getBoatStatusText(selectedBoat.status)}
                  </Tag>
                </p>
                <p>
                  <strong>容量:</strong> {selectedBoat.capacity} 人
                </p>
                <p>
                  <strong>航速:</strong> {selectedBoat.speed} 节
                </p>
                <p>
                  <strong>船员:</strong>
                </p>
                <List
                  size="small"
                  dataSource={selectedBoat.crew}
                  renderItem={(item) => <List.Item>{item}</List.Item>}
                />
                <p style={{ marginTop: 8 }}>
                  <strong>当前位置:</strong>
                </p>
                <p style={{ fontSize: 12 }}>
                  {selectedBoat.currentLocation.lat.toFixed(4)},{' '}
                  {selectedBoat.currentLocation.lng.toFixed(4)}
                </p>
                {selectedBoat.currentTaskId && (
                  <p>
                    <strong>当前任务:</strong> {selectedBoat.currentTaskId}
                  </p>
                )}
                <p>
                  <strong>上次维护:</strong> {selectedBoat.lastMaintenanceDate}
                </p>
              </div>
            ) : (
              <div style={{ textAlign: 'center', color: '#999', padding: 20 }}>
                点击地图上的船只查看详情
              </div>
            )}
          </Card>
        </Col>
      </Row>
    </div>
  )
}

export default MonitoringMap
