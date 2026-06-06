import { create } from 'zustand'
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
import {
  mockTurbines,
  mockBoats,
  mockTechnicians,
  mockSpareParts,
  mockWeatherForecast,
  mockWorkOrders,
  mockAlerts,
  mockRoutePoints,
} from '../data/mockData'

interface AppState {
  turbines: Turbine[]
  boats: Boat[]
  technicians: Technician[]
  spareParts: SparePart[]
  weatherForecast: WeatherForecast[]
  workOrders: WorkOrder[]
  alerts: Alert[]
  routePoints: RoutePoint[]
  currentUser: {
    id: string
    name: string
    role: string
  }
  setTurbines: (turbines: Turbine[]) => void
  updateTurbine: (turbine: Turbine) => void
  addTurbine: (turbine: Turbine) => void
  setBoats: (boats: Boat[]) => void
  updateBoat: (boat: Boat) => void
  addBoat: (boat: Boat) => void
  setTechnicians: (technicians: Technician[]) => void
  updateTechnician: (technician: Technician) => void
  addTechnician: (technician: Technician) => void
  setSpareParts: (parts: SparePart[]) => void
  updateSparePart: (part: SparePart) => void
  setWorkOrders: (orders: WorkOrder[]) => void
  addWorkOrder: (order: WorkOrder) => void
  updateWorkOrder: (order: WorkOrder) => void
  setAlerts: (alerts: Alert[]) => void
  addAlert: (alert: Alert) => void
  markAlertAsRead: (id: string) => void
  addRoutePoint: (point: RoutePoint) => void
  generateDailyWorkOrders: () => WorkOrder[]
  approveWorkOrder: (id: string, approved: boolean, reason?: string) => void
  startWorkOrder: (id: string) => void
  completeWorkOrder: (id: string, notes?: string) => void
  useSpareParts: (orderId: string) => void
}

export const useAppStore = create<AppState>((set, get) => ({
  turbines: mockTurbines,
  boats: mockBoats,
  technicians: mockTechnicians,
  spareParts: mockSpareParts,
  weatherForecast: mockWeatherForecast,
  workOrders: mockWorkOrders,
  alerts: mockAlerts,
  routePoints: mockRoutePoints,
  currentUser: {
    id: 'admin-001',
    name: '系统管理员',
    role: 'admin',
  },

  setTurbines: (turbines) => set({ turbines }),
  updateTurbine: (turbine) =>
    set((state) => ({
      turbines: state.turbines.map((t) =>
        t.id === turbine.id ? turbine : t
      ),
    })),
  addTurbine: (turbine) =>
    set((state) => ({ turbines: [...state.turbines, turbine] })),

  setBoats: (boats) => set({ boats }),
  updateBoat: (boat) =>
    set((state) => ({
      boats: state.boats.map((b) => (b.id === boat.id ? boat : b)),
    })),
  addBoat: (boat) =>
    set((state) => ({ boats: [...state.boats, boat] })),

  setTechnicians: (technicians) => set({ technicians }),
  updateTechnician: (technician) =>
    set((state) => ({
      technicians: state.technicians.map((t) =>
        t.id === technician.id ? technician : t
      ),
    })),
  addTechnician: (technician) =>
    set((state) => ({ technicians: [...state.technicians, technician] })),

  setSpareParts: (parts) => set({ spareParts: parts }),
  updateSparePart: (part) =>
    set((state) => ({
      spareParts: state.spareParts.map((p) =>
        p.id === part.id ? part : p
      ),
    })),

  setWorkOrders: (orders) => set({ workOrders: orders }),
  addWorkOrder: (order) =>
    set((state) => ({ workOrders: [...state.workOrders, order] })),
  updateWorkOrder: (order) =>
    set((state) => ({
      workOrders: state.workOrders.map((o) =>
        o.id === order.id ? order : o
      ),
    })),

  setAlerts: (alerts) => set({ alerts }),
  addAlert: (alert) =>
    set((state) => ({ alerts: [...state.alerts, alert] })),
  markAlertAsRead: (id) =>
    set((state) => ({
      alerts: state.alerts.map((a) => (a.id === id ? { ...a, read: true } : a)),
    })),

  addRoutePoint: (point) =>
    set((state) => ({ routePoints: [...state.routePoints, point] })),

  generateDailyWorkOrders: () => {
    const state = get()
    const today = new Date().toISOString().split('T')[0]
    const todayWeather = state.weatherForecast.find(
      (w) => w.date === today
    )
    
    const newOrders: WorkOrder[] = []
    
    if (todayWeather && todayWeather.waveHeight <= 2.0) {
      const faultTurbines = state.turbines.filter(
        (t) => t.status === 'error' || t.status === 'warning'
      )
      
      const idleBoats = state.boats.filter((b) => b.status === 'idle')
      const availableTechs = state.technicians.filter(
        (t) => t.status === 'available'
      )
      
      faultTurbines.forEach((turbine, index) => {
        if (index < idleBoats.length && index * 2 < availableTechs.length) {
          const order: WorkOrder = {
            id: `wo-${today.replace(/-/g, '')}-${String(index + 100).padStart(3, '0')}`,
            date: today,
            turbineId: turbine.id,
            turbineNumber: turbine.number,
            taskType: turbine.status === 'error' ? '故障维修' : '故障排查',
            description: `风机 ${turbine.number} 状态异常，需要现场检查维修`,
            priority: turbine.status === 'error' ? 'high' : 'medium',
            estimatedDuration: 180,
            requiredSkills: ['机械维修', '电气检查'],
            requiredParts: [],
            assignedBoatId: idleBoats[index].id,
            assignedBoatName: idleBoats[index].name,
            assignedTechnicians: [
              availableTechs[index * 2].id,
              availableTechs[index * 2 + 1]?.id,
            ].filter(Boolean),
            status: 'pending',
            createdBy: get().currentUser.name,
            createdAt: new Date().toISOString(),
          }
          newOrders.push(order)
        }
      })
    }
    
    return newOrders
  },

  approveWorkOrder: (id, approved, reason) =>
    set((state) => ({
      workOrders: state.workOrders.map((o) =>
        o.id === id
          ? {
              ...o,
              status: approved ? 'approved' : 'rejected',
              approvedBy: state.currentUser.name,
              approvedAt: new Date().toISOString(),
              rejectionReason: approved ? undefined : reason,
            }
          : o
      ),
    })),

  startWorkOrder: (id) =>
    set((state) => {
      const order = state.workOrders.find((o) => o.id === id)
      return {
        workOrders: state.workOrders.map((o) =>
          o.id === id
            ? {
                ...o,
                status: 'inProgress',
                startTime: new Date().toISOString(),
              }
            : o
        ),
        turbines: state.turbines.map((t) =>
          t.id === order?.turbineId ? { ...t, status: 'maintenance' } : t
        ),
      }
    }),

  completeWorkOrder: (id, notes) =>
    set((state) => {
      const order = state.workOrders.find((o) => o.id === id)
      return {
        workOrders: state.workOrders.map((o) =>
          o.id === id
            ? {
                ...o,
                status: 'completed',
                endTime: new Date().toISOString(),
                leaveTime: new Date().toISOString(),
                notes,
              }
            : o
        ),
        turbines: state.turbines.map((t) =>
          t.id === order?.turbineId ? { ...t, status: 'normal' } : t
        ),
      }
    }),

  useSpareParts: (orderId) =>
    set((state) => {
      const order = state.workOrders.find((o) => o.id === orderId)
      if (!order) return state

      const updatedParts = [...state.spareParts]
      order.requiredParts.forEach((rp) => {
        if (rp.quantity > 0) {
          const idx = updatedParts.findIndex((p) => p.id === rp.partId)
          if (idx !== -1) {
            updatedParts[idx] = {
              ...updatedParts[idx],
              quantity: Math.max(0, updatedParts[idx].quantity - rp.quantity),
              lastUpdated: new Date().toISOString().split('T')[0],
            }
          }
        }
      })

      return { spareParts: updatedParts }
    }),
}))
