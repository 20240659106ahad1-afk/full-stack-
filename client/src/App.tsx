import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { Alert } from 'react-bootstrap'
import { useEffect } from 'react'
import 'bootstrap/dist/css/bootstrap.min.css'
import 'bootstrap-icons/font/bootstrap-icons.css'
import './styles/custom.css'
import { AuthProvider, useAuth } from './context/AuthContext'
import { Navbar } from './components/Navbar'
import Home from './pages/Home'
import Login from './pages/Login'
import Register from './pages/Register'
import ForgotPassword from './pages/ForgotPassword'
import VerifyResetCode from './pages/VerifyResetCode'
import ResetPassword from './pages/ResetPassword'
import Packages from './pages/Packages'
import PackageDetail from './pages/PackageDetail'
import BookingPage from './pages/BookingPage'
import BookingMealsPage from './pages/BookingMealsPage'
import RestaurantMenuPage from './pages/RestaurantMenuPage'
import MyBookings from './pages/MyBookings'
import MealPackages from './pages/MealPackages'
import ProfilePage from './pages/ProfilePage'
import AdminPanel from './pages/AdminPanel'
import NotFound from './pages/NotFound'
import type { ReactNode } from 'react'
import { MovingVehicle } from './components/Feedback'

function ProtectedRoute({ children }: { children: ReactNode }) {
  const { session, loading } = useAuth()
  const location = useLocation()
  if (loading) return <div className="page-loader" role="status" aria-label="Loading"><MovingVehicle /></div>
  if (!session) return <Navigate to="/login" replace state={{ from: location.pathname }} />
  return <>{children}</>
}

function AdminRoute({ children }: { children: ReactNode }) {
  const { profile, loading } = useAuth()
  if (loading) return <div className="page-loader" role="status" aria-label="Loading"><MovingVehicle /></div>
  if (!profile || !['admin', 'moderator'].includes(profile.role)) return <Navigate to="/" replace />
  return <>{children}</>
}

/** Restores the scroll position on navigation, except when opening a new page. */
function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior }) }, [pathname])
  return null
}

function AppRoutes() {
  const { error } = useAuth()
  const location = useLocation()
  return (
    <>
      <ScrollToTop />
      <Navbar />
      {error && (
        <Alert variant="danger" className="m-3 mb-0 global-alert" role="alert">
          <i className="bi bi-exclamation-triangle-fill me-2" />{error}
        </Alert>
      )}
      <main key={location.pathname}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/verify-reset-code" element={<VerifyResetCode />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="/packages" element={<Packages />} />
          <Route path="/packages/:id" element={<PackageDetail />} />
          <Route path="/booking/:packageId" element={<ProtectedRoute><BookingPage /></ProtectedRoute>} />
          <Route path="/booking/:packageId/restaurants" element={<ProtectedRoute><RestaurantMenuPage /></ProtectedRoute>} />
          <Route path="/profile/bookings/:bookingId/meals" element={<ProtectedRoute><BookingMealsPage /></ProtectedRoute>} />
          <Route path="/my-bookings" element={<ProtectedRoute><MyBookings /></ProtectedRoute>} />
          <Route path="/meals" element={<MealPackages />} />
          <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
          <Route path="/admin" element={<AdminRoute><AdminPanel /></AdminRoute>} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
    </>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  )
}
