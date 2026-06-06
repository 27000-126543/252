export type TurbineStatus = 'normal' | 'warning' | 'error' | 'maintenance'

export interface FaultRecord {
  id: string
  date: string
  description: string
  faultType: string
  resolved: boolean
  resolvedDate?: string
}

export interface Turbine {
  id: string
  number: string
  name: string
  location: {
    lat: number
    lng: number
  }
  model: string
  ratedPower: number
  manufacturer: string
  installationDate: string
  status: TurbineStatus
  faultHistory: FaultRecord[]
  currentPower?: number
  temperature?: number
  windSpeed?: number
  rotorSpeed?: number
  lastMaintenanceDate?: string
}

export type BoatStatus = 'idle' | 'working' | 'maintenance' | 'disabled'

export interface Boat {
  id: string
  name: string
  number: string
  capacity: number
  speed: number
  status: BoatStatus
  currentLocation: {
    lat: number
    lng: number
  }
  currentTaskId?: string
  crew: string[]
  lastMaintenanceDate: string
}

export type SkillLevel = 'junior' | 'intermediate' | 'senior' | 'expert'

export interface Technician {
  id: string
  name: string
  employeeId: string
  skillLevel: SkillLevel
  certifications: string[]
  specialties: string[]
  phone: string
  status: 'available' | 'onDuty' | 'leave'
  currentTaskId?: string
}

export type SparePartType = 'blade' | 'gearbox' | 'converter' | 'controller' | 'sensor' | 'cable' | 'other'

export interface SparePart {
  id: string
  name: string
  type: SparePartType
  model: string
  quantity: number
  safeStock: number
  unit: string
  location: string
  lastUpdated: string
}

export interface WeatherForecast {
  date: string
  windSpeed: number
  windDirection: number
  waveHeight: number
  visibility: number
  temperature: number
  tideLevels: Array<{
    time: string
    height: number
    type: 'high' | 'low'
  }>
}

export type WorkOrderStatus = 'pending' | 'approved' | 'rejected' | 'inProgress' | 'completed' | 'adjusting'

export interface WorkOrder {
  id: string
  date: string
  turbineId: string
  turbineNumber: string
  taskType: string
  description: string
  priority: 'low' | 'medium' | 'high' | 'urgent'
  estimatedDuration: number
  requiredSkills: string[]
  requiredParts: Array<{
    partId: string
    partName: string
    quantity: number
  }>
  assignedBoatId?: string
  assignedBoatName?: string
  assignedTechnicians: string[]
  startTime?: string
  endTime?: string
  boardTime?: string
  leaveTime?: string
  status: WorkOrderStatus
  createdBy: string
  createdAt: string
  approvedBy?: string
  approvedAt?: string
  rejectionReason?: string
  adjustmentRequest?: string
  adjustmentApproved?: boolean
  checkInLocation?: {
    lat: number
    lng: number
  }
  checkOutLocation?: {
    lat: number
    lng: number
  }
  actualPartsUsed?: Array<{
    partId: string
    partName: string
    quantity: number
  }>
  notes?: string
}

export interface Alert {
  id: string
  type: 'overtime' | 'safety' | 'weather' | 'inventory' | 'system'
  level: 'info' | 'warning' | 'danger'
  title: string
  message: string
  timestamp: string
  read: boolean
  relatedId?: string
}

export interface DailyStatistics {
  date: string
  windFarmId: string
  totalPowerGeneration: number
  turbineCount: number
  faultCount: number
  avgRepairTime: number
  boatUtilization: number
  completedTasks: number
}

export interface RoutePoint {
  lat: number
  lng: number
  timestamp: string
  boatId: string
}
