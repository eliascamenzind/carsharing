import { HashRouter, Navigate, Route, Routes } from 'react-router-dom'
import { Layout } from '../components/Layout'
import { AdminPage } from '../pages/AdminPage'
import { HomePage } from '../pages/HomePage'
import { JourneyPage } from '../pages/JourneyPage'
import { ReservationsPage } from '../pages/ReservationsPage'

export function App() {
  return (
    <HashRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<HomePage />} />
          <Route path="/car/:carId" element={<JourneyPage />} />
          <Route path="/reservations" element={<ReservationsPage />} />
          <Route path="/admin" element={<AdminPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </HashRouter>
  )
}