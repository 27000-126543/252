import { useState } from 'react'
import {
  Card,
  Row,
  Col,
  DatePicker,
  Select,
  Button,
  Space,
  Statistic,
  Tabs,
  Table,
  message,
} from 'antd'
import {
  DownloadOutlined,
  ThunderboltOutlined,
  WarningOutlined,
  ClockCircleOutlined,
  ShopOutlined,
} from '@ant-design/icons'
import ReactECharts from 'echarts-for-react'
import { useAppStore } from '../store/useAppStore'
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import dayjs from 'dayjs'

const { RangePicker } = DatePicker
const { Option } = Select
const { TabPane } = Tabs

const Statistics = () => {
  const turbines = useAppStore((state) => state.turbines)
  const workOrders = useAppStore((state) => state.workOrders)
  const boats = useAppStore((state) => state.boats)
  const [windFarm, setWindFarm] = useState('all')
  const [manufacturer, setManufacturer] = useState('all')
  const [dateRange, setDateRange] = useState<[dayjs.Dayjs | null, dayjs.Dayjs | null]>([
    dayjs().subtract(30, 'day'),
    dayjs(),
  ])

  const manufacturers = [...new Set(turbines.map((t) => t.manufacturer))]

  const totalPowerGeneration = turbines.reduce(
    (sum, t) => sum + (t.currentPower || 0) * 24 * 30,
    0
  )

  const faultCount = workOrders.filter(
    (o) => o.taskType === '故障维修' || o.taskType === '故障排查'
  ).length

  const completedOrders = workOrders.filter((o) => o.status === 'completed')
  const avgRepairTime = completedOrders.length > 0
    ? completedOrders.reduce((sum, o) => sum + o.estimatedDuration, 0) / completedOrders.length
    : 0

  const workingBoats = boats.filter((b) => b.status === 'working').length
  const boatUtilization = (workingBoats / boats.length) * 100

  const monthlyPowerOption = {
    tooltip: {
      trigger: 'axis',
    },
    legend: {
      data: ['计划发电量', '实际发电量'],
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true,
    },
    xAxis: {
      type: 'category',
      data: Array.from({ length: 12 }, (_, i) => `${i + 1}月`),
    },
    yAxis: {
      type: 'value',
      name: '万kWh',
    },
    series: [
      {
        name: '计划发电量',
        type: 'bar',
        data: Array.from({ length: 12 }, () => 2000 + Math.random() * 500),
        itemStyle: { color: '#91cc75' },
      },
      {
        name: '实际发电量',
        type: 'bar',
        data: Array.from({ length: 12 }, () => 1800 + Math.random() * 500),
        itemStyle: { color: '#5470c6' },
      },
    ],
  }

  const faultRateOption = {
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
      data: manufacturers,
    },
    yAxis: {
      type: 'value',
      name: '故障率(%)',
    },
    series: [
      {
        name: '故障率',
        type: 'bar',
        data: manufacturers.map(() => (2 + Math.random() * 5).toFixed(2)),
        itemStyle: {
          color: (params: any) => {
            const colors = ['#5470c6', '#91cc75', '#fac858', '#ee6666', '#73c0de']
            return colors[params.dataIndex % colors.length]
          },
        },
      },
    ],
  }

  const repairTimeOption = {
    tooltip: {
      trigger: 'axis',
    },
    legend: {
      data: ['平均修复时间'],
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true,
    },
    xAxis: {
      type: 'category',
      data: Array.from({ length: 12 }, (_, i) => `${i + 1}月`),
    },
    yAxis: {
      type: 'value',
      name: '分钟',
    },
    series: [
      {
        name: '平均修复时间',
        type: 'line',
        smooth: true,
        data: Array.from({ length: 12 }, () => 120 + Math.random() * 120),
        areaStyle: {
          color: {
            type: 'linear',
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              { offset: 0, color: 'rgba(84, 112, 198, 0.8)' },
              { offset: 1, color: 'rgba(84, 112, 198, 0.1)' },
            ],
          },
        },
      },
    ],
  }

  const boatUtilOption = {
    tooltip: {
      trigger: 'item',
    },
    legend: {
      orient: 'vertical',
      left: 'left',
    },
    series: [
      {
        name: '船只状态',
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
          { value: boats.filter((b) => b.status === 'working').length, name: '作业中', itemStyle: { color: '#1890ff' } },
          { value: boats.filter((b) => b.status === 'idle').length, name: '空闲', itemStyle: { color: '#52c41a' } },
          { value: boats.filter((b) => b.status === 'maintenance').length, name: '维护中', itemStyle: { color: '#faad14' } },
          { value: boats.filter((b) => b.status === 'disabled').length, name: '禁用', itemStyle: { color: '#ff4d4f' } },
        ],
      },
    ],
  }

  const handleExportPDF = () => {
    const doc = new jsPDF()
    
    doc.setFontSize(20)
    doc.text('海上风电场月度运维报告', 105, 20, { align: 'center' })
    
    doc.setFontSize(12)
    doc.text(`报告周期: ${dateRange[0]?.format('YYYY-MM-DD') || '-'} 至 ${dateRange[1]?.format('YYYY-MM-DD') || '-'}`, 14, 35)
    doc.text(`生成时间: ${dayjs().format('YYYY-MM-DD HH:mm:ss')}`, 14, 42)
    
    doc.setFontSize(14)
    doc.text('一、关键指标统计', 14, 55)
    
    const summaryData = [
      ['总发电量', `${(totalPowerGeneration / 10000).toFixed(2)} 万kWh`],
      ['故障数量', `${faultCount} 次`],
      ['平均修复时间', `${avgRepairTime.toFixed(0)} 分钟`],
      ['船只利用率', `${boatUtilization.toFixed(1)} %`],
      ['风机总数', `${turbines.length} 台`],
      ['运维船只', `${boats.length} 艘`],
    ]
    
    autoTable(doc, {
      startY: 65,
      head: [['指标', '数值']],
      body: summaryData,
      theme: 'grid',
      headStyles: { fillColor: [24, 144, 255] },
    })
    
    const currentY = (doc as any).lastAutoTable.finalY + 15
    
    doc.setFontSize(14)
    doc.text('二、风机运行状态统计', 14, currentY)
    
    const turbineStats = [
      ['正常运行', turbines.filter((t) => t.status === 'normal').length, '台'],
      ['告警状态', turbines.filter((t) => t.status === 'warning').length, '台'],
      ['故障停机', turbines.filter((t) => t.status === 'error').length, '台'],
      ['维护中', turbines.filter((t) => t.status === 'maintenance').length, '台'],
    ]
    
    autoTable(doc, {
      startY: currentY + 10,
      head: [['状态', '数量', '单位']],
      body: turbineStats,
      theme: 'grid',
      headStyles: { fillColor: [82, 196, 26] },
    })
    
    const nextY = (doc as any).lastAutoTable.finalY + 15
    
    doc.setFontSize(14)
    doc.text('三、各厂家故障率统计', 14, nextY)
    
    const manufacturerData = manufacturers.map((m) => {
      const mTurbines = turbines.filter((t) => t.manufacturer === m)
      const mFaults = mTurbines.filter(
        (t) => t.faultHistory.length > 0
      ).length
      const rate = mTurbines.length > 0 ? (mFaults / mTurbines.length) * 100 : 0
      return [m, mTurbines.length, mFaults, `${rate.toFixed(2)}%`]
    })
    
    autoTable(doc, {
      startY: nextY + 10,
      head: [['生产厂家', '风机数量', '故障数量', '故障率']],
      body: manufacturerData,
      theme: 'grid',
      headStyles: { fillColor: [250, 173, 20] },
    })
    
    doc.save(`海上风电场运维报告_${dayjs().format('YYYYMMDD')}.pdf`)
    message.success('报告导出成功！')
  }

  const workOrderColumns = [
    {
      title: '工单编号',
      dataIndex: 'id',
      key: 'id',
    },
    {
      title: '风机编号',
      dataIndex: 'turbineNumber',
      key: 'turbineNumber',
    },
    {
      title: '任务类型',
      dataIndex: 'taskType',
      key: 'taskType',
    },
    {
      title: '优先级',
      dataIndex: 'priority',
      key: 'priority',
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
    },
    {
      title: '创建时间',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (val: string) => dayjs(val).format('YYYY-MM-DD HH:mm'),
    },
  ]

  return (
    <div>
      <Card>
        <Row gutter={16} align="middle">
          <Col span={6}>
            <span style={{ marginRight: 8 }}>风场:</span>
            <Select
              value={windFarm}
              onChange={setWindFarm}
              style={{ width: 'calc(100% - 50px)' }}
            >
              <Option value="all">全部风场</Option>
              <Option value="wf-001">东海风电场A区</Option>
              <Option value="wf-002">东海风电场B区</Option>
            </Select>
          </Col>
          <Col span={6}>
            <span style={{ marginRight: 8 }}>厂家:</span>
            <Select
              value={manufacturer}
              onChange={setManufacturer}
              style={{ width: 'calc(100% - 50px)' }}
            >
              <Option value="all">全部厂家</Option>
              {manufacturers.map((m) => (
                <Option key={m} value={m}>
                  {m}
                </Option>
              ))}
            </Select>
          </Col>
          <Col span={8}>
            <span style={{ marginRight: 8 }}>时间范围:</span>
            <RangePicker
              value={dateRange as [dayjs.Dayjs, dayjs.Dayjs]}
              onChange={(dates) => setDateRange(dates as [dayjs.Dayjs | null, dayjs.Dayjs | null])}
              style={{ width: 'calc(100% - 70px)' }}
            />
          </Col>
          <Col span={4} style={{ textAlign: 'right' }}>
            <Button type="primary" icon={<DownloadOutlined />} onClick={handleExportPDF}>
              导出PDF报告
            </Button>
          </Col>
        </Row>
      </Card>

      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col span={6}>
          <Card>
            <Statistic
              title="累计发电量"
              value={totalPowerGeneration / 10000}
              precision={2}
              suffix="万kWh"
              prefix={<ThunderboltOutlined style={{ color: '#1890ff' }} />}
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="故障总数"
              value={faultCount}
              suffix="次"
              prefix={<WarningOutlined style={{ color: '#ff4d4f' }} />}
              valueStyle={{ color: '#ff4d4f' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="平均修复时间"
              value={avgRepairTime}
              precision={0}
              suffix="分钟"
              prefix={<ClockCircleOutlined style={{ color: '#faad14' }} />}
              valueStyle={{ color: '#faad14' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="船只利用率"
              value={boatUtilization}
              precision={1}
              suffix="%"
              prefix={<ShopOutlined style={{ color: '#722ed1' }} />}
              valueStyle={{ color: '#722ed1' }}
            />
          </Card>
        </Col>
      </Row>

      <Card style={{ marginTop: 16 }}>
        <Tabs defaultActiveKey="power">
          <TabPane tab="发电量统计" key="power">
            <ReactECharts option={monthlyPowerOption} style={{ height: 400 }} />
          </TabPane>
          <TabPane tab="故障率统计" key="fault">
            <ReactECharts option={faultRateOption} style={{ height: 400 }} />
          </TabPane>
          <TabPane tab="修复时间趋势" key="repair">
            <ReactECharts option={repairTimeOption} style={{ height: 400 }} />
          </TabPane>
          <TabPane tab="船只利用率" key="boat">
            <ReactECharts option={boatUtilOption} style={{ height: 400 }} />
          </TabPane>
          <TabPane tab="工单明细" key="orders">
            <Table
              columns={workOrderColumns}
              dataSource={workOrders}
              rowKey="id"
              pagination={{ pageSize: 10 }}
            />
          </TabPane>
        </Tabs>
      </Card>
    </div>
  )
}

export default Statistics
