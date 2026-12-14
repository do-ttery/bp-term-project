import { BrowserRouter, Route, Routes } from 'react-router-dom'
import AppProviders from './context/AppProviders.jsx'
import Header from './components/Header.jsx'
import ProtectedRoute from './routes/ProtectedRoute.jsx'
import GuestRoute from './routes/GuestRoute.jsx'
import LoginPage from './pages/LoginPage.jsx'
import PlansPage from './pages/PlansPage.jsx'
import NotFoundPage from './pages/NotFoundPage.jsx'

export default function App() {
  return (
    <AppProviders>
      <BrowserRouter>
        <Header />
        <Routes>
          <Route element={<GuestRoute />}>
            <Route path="/login" element={<LoginPage />} />
          </Route>
          <Route element={<ProtectedRoute />}>
            <Route path="/" element={<PlansPage />} />
          </Route>
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </BrowserRouter>
    </AppProviders>
  )
}
