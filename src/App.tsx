import { Routes, Route, Navigate } from 'react-router-dom'
import MainLayout from './components/Layout/MainLayout'
import Dashboard from './pages/Dashboard'
import TurbineManagement from './pages/TurbineManagement'
import WorkOrderManagement from './pages/WorkOrderManagement'
import Scheduling from './pages/Scheduling'
import Approval from './pages/Approval'
import Monitoring from './pages/Monitoring'
import MonitoringMap from './pages/MonitoringMap'
import Inventory from './pages/Inventory'
import Statistics from './pages/Statistics'
import Weather from './pages/Weather'
import BoatManagement from './pages/BoatManagement'
import Personnel from './pages/Personnel'

function App() {
  return (
    <Routes>
      <Route path="/" element={<MainLayout />}>
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="turbines" element={<TurbineManagement />} />
        <Route path="boats" element={<BoatManagement />} />
        <Route path="personnel" element={<Personnel />} />
        <Route path="inventory" element={<Inventory />} />
        <Route path="weather" element={<Weather />} />
        <Route path="scheduling" element={<Scheduling />} />
        <Route path="workorders" element={<WorkOrderManagement />} />
        <Route path="approval" element={<Approval />} />
        <Route path="monitoring" element={<Monitoring />} />
        <Route path="map" element={<MonitoringMap />} />
        <Route path="statistics" element={<Statistics />} />
      </Route>
    </Routes>
  )
}

export default App
