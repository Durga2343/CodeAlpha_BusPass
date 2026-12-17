import { Navigate, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import ProtectedRoute from './components/ProtectedRoute'
import AdminDashboard from './pages/AdminDashboard'
import BusResults from './pages/BusResults'
import Home from './pages/Home'
import Login from './pages/Login'
import Register from './pages/Register'
import SeatSelection from './pages/SeatSelection'
import UserDashboard from './pages/UserDashboard'
import VerifyTicket from './pages/VerifyTicket'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/buses" element={<BusResults />} />
        <Route path="/seats/:busId" element={<SeatSelection />} />
        <Route path="/verify" element={<VerifyTicket />} />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <UserDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin"
          element={
            <ProtectedRoute adminOnly>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}
