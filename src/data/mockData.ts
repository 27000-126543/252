import {
  Turbine,
  Boat,
  Technician,
  SparePart,
  WeatherForecast,
  WorkOrder,
  Alert,
  RoutePoint,
} from '../types'

const baseLat = 30.5
const baseLng = 122.0

export const mockTurbines: Turbine[] = Array.from({ length: 50 }, (_, i) => {
  const row = Math.floor(i / 10)
  const col = i % 10
  const statuses: Turbine['status'][] = ['normal', 'normal', 'normal', 'normal', 'warning', 'error', 'maintenance']
  const randomStatus = statuses[Math.floor(Math.random() * statuses.length)]
  
  return {
    id: `turbine-${String(i + 1).padStart(3, '0')}`,
    number: `WT-${String(i + 1).padStart(3, '0')}`,
    name: `风机 ${i + 1}号`,
    location: {
      lat: baseLat + row * 0.05 + (Math.random() - 0.5) * 0.01,
      lng: baseLng + col * 0.08 + (Math.random() - 0.5) * 0.01,
    },
    model: i % 3 === 0 ? 'SEW-6.25-172' : i % 3 === 1 ? 'GW171-6.0MW' : 'H171-5.0MW',
    ratedPower: i % 3 === 0 ? 6.25 : i % 3 === 1 ? 6.0 : 5.0,
    manufacturer: i % 3 === 0 ? '上海电气' : i % 3 === 1 ? '金风科技' : '远景能源',
    installationDate: `202${Math.floor(Math.random() * 3) + 1}-${String(Math.floor(Math.random() * 12) + 1).padStart(2, '0')}-${String(Math.floor(Math.random() * 28) + 1).padStart(2, '0')}`,
    status: randomStatus,
    currentPower: randomStatus === 'normal' ? Math.random() * 5 + 2 : randomStatus === 'warning' ? Math.random() * 3 : 0,
    temperature: 25 + Math.random() * 20,
    windSpeed: 5 + Math.random() * 10,
    rotorSpeed: randomStatus === 'normal' || randomStatus === 'warning' ? 10 + Math.random() * 5 : 0,
    lastMaintenanceDate: `2024-${String(Math.floor(Math.random() * 12) + 1).padStart(2, '0')}-${String(Math.floor(Math.random() * 28) + 1).padStart(2, '0')}`,
    faultHistory: Array.from({ length: Math.floor(Math.random() * 5) }, (_, j) => ({
      id: `fault-${i}-${j}`,
      date: `202${Math.floor(Math.random() * 4)}-${String(Math.floor(Math.random() * 12) + 1).padStart(2, '0')}-${String(Math.floor(Math.random() * 28) + 1).padStart(2, '0')}`,
      description: ['齿轮箱温度异常', '变桨系统故障', '发电机轴承磨损', '偏航系统异响', '电气连接松动'][Math.floor(Math.random() * 5)],
      faultType: ['机械故障', '电气故障', '控制系统故障'][Math.floor(Math.random() * 3)],
      resolved: Math.random() > 0.2,
      resolvedDate: Math.random() > 0.2 ? `202${Math.floor(Math.random() * 4)}-${String(Math.floor(Math.random() * 12) + 1).padStart(2, '0')}-${String(Math.floor(Math.random() * 28) + 1).padStart(2, '0')}` : undefined,
    })),
  }
})

export const mockBoats: Boat[] = [
  {
    id: 'boat-001',
    name: '运维一号',
    number: 'YW-001',
    capacity: 12,
    speed: 25,
    status: 'working',
    currentLocation: { lat: baseLat + 0.15, lng: baseLng + 0.3 },
    currentTaskId: 'wo-20240606-001',
    crew: ['张船长', '李大副'],
    lastMaintenanceDate: '2024-05-15',
  },
  {
    id: 'boat-002',
    name: '运维二号',
    number: 'YW-002',
    capacity: 15,
    speed: 28,
    status: 'idle',
    currentLocation: { lat: baseLat + 0.05, lng: baseLng + 0.1 },
    crew: ['王船长', '赵大副'],
    lastMaintenanceDate: '2024-05-20',
  },
  {
    id: 'boat-003',
    name: '运维三号',
    number: 'YW-003',
    capacity: 10,
    speed: 22,
    status: 'maintenance',
    currentLocation: { lat: baseLat + 0.02, lng: baseLng + 0.05 },
    crew: ['刘船长', '陈大副'],
    lastMaintenanceDate: '2024-06-01',
  },
  {
    id: 'boat-004',
    name: '救援一号',
    number: 'JY-001',
    capacity: 8,
    speed: 35,
    status: 'idle',
    currentLocation: { lat: baseLat + 0.03, lng: baseLng + 0.08 },
    crew: ['周船长', '吴大副'],
    lastMaintenanceDate: '2024-05-25',
  },
  {
    id: 'boat-005',
    name: '运维五号',
    number: 'YW-005',
    capacity: 18,
    speed: 26,
    status: 'working',
    currentLocation: { lat: baseLat + 0.25, lng: baseLng + 0.5 },
    currentTaskId: 'wo-20240606-002',
    crew: ['郑船长', '孙大副'],
    lastMaintenanceDate: '2024-05-10',
  },
]

export const mockTechnicians: Technician[] = [
  { id: 'tech-001', name: '张伟', employeeId: 'EMP001', skillLevel: 'expert', certifications: ['高压电工', '高空作业', '风机运维'], specialties: ['齿轮箱', '发电机'], phone: '13800138001', status: 'onDuty', currentTaskId: 'wo-20240606-001' },
  { id: 'tech-002', name: '李强', employeeId: 'EMP002', skillLevel: 'senior', certifications: ['高压电工', '风机运维'], specialties: ['变流器', '控制系统'], phone: '13800138002', status: 'onDuty', currentTaskId: 'wo-20240606-001' },
  { id: 'tech-003', name: '王磊', employeeId: 'EMP003', skillLevel: 'senior', certifications: ['高压电工', '高空作业', '焊接'], specialties: ['叶片', '机械结构'], phone: '13800138003', status: 'available' },
  { id: 'tech-004', name: '刘洋', employeeId: 'EMP004', skillLevel: 'intermediate', certifications: ['低压电工', '风机运维'], specialties: ['传感器', '通信系统'], phone: '13800138004', status: 'available' },
  { id: 'tech-005', name: '陈明', employeeId: 'EMP005', skillLevel: 'intermediate', certifications: ['高压电工', '风机运维'], specialties: ['变桨系统', '偏航系统'], phone: '13800138005', status: 'onDuty', currentTaskId: 'wo-20240606-002' },
  { id: 'tech-006', name: '赵鹏', employeeId: 'EMP006', skillLevel: 'junior', certifications: ['低压电工'], specialties: ['日常巡检', '清洁维护'], phone: '13800138006', status: 'available' },
  { id: 'tech-007', name: '孙涛', employeeId: 'EMP007', skillLevel: 'expert', certifications: ['高压电工', '高空作业', '风机运维', '无损检测'], specialties: ['齿轮箱', '轴承'], phone: '13800138007', status: 'available' },
  { id: 'tech-008', name: '周杰', employeeId: 'EMP008', skillLevel: 'senior', certifications: ['高压电工', '自动化控制'], specialties: ['变流器', 'PLC系统'], phone: '13800138008', status: 'available' },
  { id: 'tech-009', name: '吴浩', employeeId: 'EMP009', skillLevel: 'intermediate', certifications: ['高压电工', '风机运维'], specialties: ['液压系统', '冷却系统'], phone: '13800138009', status: 'leave' },
  { id: 'tech-010', name: '郑凯', employeeId: 'EMP010', skillLevel: 'junior', certifications: ['低压电工', '风机运维'], specialties: ['数据采集', '状态监测'], phone: '13800138010', status: 'available' },
]

export const mockSpareParts: SparePart[] = [
  { id: 'part-001', name: '风机叶片', type: 'blade', model: 'BL-68.5M-A', quantity: 12, safeStock: 6, unit: '片', location: 'A区-01', lastUpdated: '2024-06-05' },
  { id: 'part-002', name: '齿轮箱', type: 'gearbox', model: 'GB-3MW-SN', quantity: 3, safeStock: 2, unit: '台', location: 'B区-05', lastUpdated: '2024-06-05' },
  { id: 'part-003', name: '全功率变流器', type: 'converter', model: 'CON-6.0M-FG', quantity: 5, safeStock: 3, unit: '台', location: 'C区-02', lastUpdated: '2024-06-05' },
  { id: 'part-004', name: '主控制器', type: 'controller', model: 'CTRL-MAIN-V2', quantity: 8, safeStock: 4, unit: '台', location: 'C区-08', lastUpdated: '2024-06-05' },
  { id: 'part-005', name: '振动传感器', type: 'sensor', model: 'SEN-VIB-100', quantity: 45, safeStock: 20, unit: '个', location: 'D区-03', lastUpdated: '2024-06-05' },
  { id: 'part-006', name: '温度传感器', type: 'sensor', model: 'SEN-TEMP-PT100', quantity: 60, safeStock: 30, unit: '个', location: 'D区-04', lastUpdated: '2024-06-05' },
  { id: 'part-007', name: '动力电缆', type: 'cable', model: 'CAB-35KV-3x240', quantity: 800, safeStock: 500, unit: '米', location: 'E区-01', lastUpdated: '2024-06-05' },
  { id: 'part-008', name: '控制电缆', type: 'cable', model: 'CAB-CTRL-16x1.5', quantity: 1500, safeStock: 1000, unit: '米', location: 'E区-02', lastUpdated: '2024-06-05' },
  { id: 'part-009', name: '变桨轴承', type: 'other', model: 'BRG-PITCH-2.5M', quantity: 4, safeStock: 2, unit: '套', location: 'B区-08', lastUpdated: '2024-06-05' },
  { id: 'part-010', name: '偏航电机', type: 'other', model: 'MOT-YAW-5KW', quantity: 6, safeStock: 3, unit: '台', location: 'B区-12', lastUpdated: '2024-06-05' },
]

const today = new Date()
export const mockWeatherForecast: WeatherForecast[] = Array.from({ length: 7 }, (_, i) => {
  const date = new Date(today)
  date.setDate(date.getDate() + i)
  const dateStr = date.toISOString().split('T')[0]
  
  return {
    date: dateStr,
    windSpeed: 5 + Math.random() * 15,
    windDirection: Math.random() * 360,
    waveHeight: 0.5 + Math.random() * 2.5,
    visibility: 5 + Math.random() * 15,
    temperature: 18 + Math.random() * 10,
    tideLevels: [
      { time: '06:30', height: 4.2 + Math.random() * 0.5, type: 'high' },
      { time: '12:45', height: 0.8 + Math.random() * 0.5, type: 'low' },
      { time: '18:20', height: 4.0 + Math.random() * 0.5, type: 'high' },
      { time: '23:55', height: 1.0 + Math.random() * 0.5, type: 'low' },
    ],
  }
})

export const mockWorkOrders: WorkOrder[] = [
  {
    id: 'wo-20240606-001',
    date: '2024-06-06',
    turbineId: 'turbine-015',
    turbineNumber: 'WT-015',
    taskType: '故障维修',
    description: '齿轮箱温度异常升高，需要检查润滑油系统和轴承状态',
    priority: 'high',
    estimatedDuration: 240,
    requiredSkills: ['齿轮箱', '机械维修'],
    requiredParts: [
      { partId: 'part-002', partName: '齿轮箱', quantity: 0 },
      { partId: 'part-005', partName: '振动传感器', quantity: 2 },
    ],
    assignedBoatId: 'boat-001',
    assignedBoatName: '运维一号',
    assignedTechnicians: ['tech-001', 'tech-002'],
    startTime: '2024-06-06T08:00:00',
    boardTime: '2024-06-06T09:30:00',
    status: 'inProgress',
    createdBy: '调度员-王',
    createdAt: '2024-06-05T16:30:00',
    approvedBy: '总工-李',
    approvedAt: '2024-06-05T17:00:00',
    checkInLocation: { lat: baseLat + 0.15, lng: baseLng + 0.4 },
  },
  {
    id: 'wo-20240606-002',
    date: '2024-06-06',
    turbineId: 'turbine-032',
    turbineNumber: 'WT-032',
    taskType: '定期维护',
    description: '季度例行维护：检查螺栓扭矩、更换滤芯、清洁散热器',
    priority: 'medium',
    estimatedDuration: 180,
    requiredSkills: ['日常维护', '机械检查'],
    requiredParts: [
      { partId: 'part-010', partName: '偏航电机', quantity: 0 },
    ],
    assignedBoatId: 'boat-005',
    assignedBoatName: '运维五号',
    assignedTechnicians: ['tech-005'],
    startTime: '2024-06-06T09:00:00',
    status: 'inProgress',
    createdBy: '调度员-王',
    createdAt: '2024-06-05T15:00:00',
    approvedBy: '总工-李',
    approvedAt: '2024-06-05T15:30:00',
  },
  {
    id: 'wo-20240606-003',
    date: '2024-06-06',
    turbineId: 'turbine-008',
    turbineNumber: 'WT-008',
    taskType: '故障排查',
    description: '变桨系统通讯中断，需排查控制模块和通讯线路',
    priority: 'urgent',
    estimatedDuration: 150,
    requiredSkills: ['变流器', '控制系统'],
    requiredParts: [
      { partId: 'part-003', partName: '全功率变流器', quantity: 1 },
      { partId: 'part-004', partName: '主控制器', quantity: 1 },
    ],
    assignedTechnicians: [],
    status: 'pending',
    createdBy: '调度员-王',
    createdAt: '2024-06-06T07:00:00',
  },
  {
    id: 'wo-20240606-004',
    date: '2024-06-06',
    turbineId: 'turbine-045',
    turbineNumber: 'WT-045',
    taskType: '部件更换',
    description: '叶片表面损伤修复，需更换小型部件',
    priority: 'low',
    estimatedDuration: 120,
    requiredSkills: ['叶片', '高空作业'],
    requiredParts: [
      { partId: 'part-001', partName: '风机叶片', quantity: 0 },
    ],
    assignedTechnicians: [],
    status: 'pending',
    createdBy: '调度员-王',
    createdAt: '2024-06-06T07:30:00',
  },
]

export const mockAlerts: Alert[] = [
  {
    id: 'alert-001',
    type: 'inventory',
    level: 'warning',
    title: '备件库存预警',
    message: '齿轮箱库存已接近安全库存（当前3台，安全库存2台）',
    timestamp: '2024-06-06T08:15:00',
    read: false,
    relatedId: 'part-002',
  },
  {
    id: 'alert-002',
    type: 'weather',
    level: 'warning',
    title: '天气预警',
    message: '预计今日下午浪高将达到2.3米，请注意作业安全',
    timestamp: '2024-06-06T06:30:00',
    read: false,
  },
  {
    id: 'alert-003',
    type: 'system',
    level: 'info',
    title: '系统通知',
    message: '今日共生成4个作业计划，请及时审批',
    timestamp: '2024-06-06T07:00:00',
    read: true,
  },
]

export const mockRoutePoints: RoutePoint[] = [
  ...Array.from({ length: 20 }, (_, i) => ({
    lat: baseLat + 0.05 + i * 0.008,
    lng: baseLng + 0.1 + i * 0.012,
    timestamp: new Date(Date.now() - (20 - i) * 300000).toISOString(),
    boatId: 'boat-001',
  })),
  ...Array.from({ length: 15 }, (_, i) => ({
    lat: baseLat + 0.03 + i * 0.015,
    lng: baseLng + 0.08 + i * 0.025,
    timestamp: new Date(Date.now() - (15 - i) * 300000).toISOString(),
    boatId: 'boat-005',
  })),
]
