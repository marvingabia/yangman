import { Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar'
import ProtectedRoute from './components/ProtectedRoute'
import Landing from './pages/Landing'
import Login from './pages/Login'
import Register from './pages/Register'
import CanvasPage from './pages/Canvas'
import UserDashboard from './pages/UserDashboard'
import AdminDashboard from './pages/AdminDashboard'
import BranchReport from './pages/BranchReport'

function App() {
  return (
    <Routes>
      {/* No navbar pages */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/admin" element={
        <ProtectedRoute role="admin"><AdminDashboard /></ProtectedRoute>
      } />
      <Route path="/branch" element={
        <ProtectedRoute><BranchReport /></ProtectedRoute>
      } />

      {/* Pages with navbar */}
      <Route path="*" element={
        <>
          <Navbar />
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/canvas" element={
              <ProtectedRoute><CanvasPage /></ProtectedRoute>
            } />
            <Route path="/dashboard" element={
              <ProtectedRoute><UserDashboard /></ProtectedRoute>
            } />
          </Routes>
        </>
      } />
    </Routes>
  )
}

export default App
