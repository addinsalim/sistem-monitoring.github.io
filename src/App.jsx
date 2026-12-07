import React, { useState, useEffect } from 'react'
import Sidebar from './components/Sidebar'
import Header from './components/Header'
import AdminLoginModal from './components/AdminLoginModal'
import Beranda from './pages/Beranda'
import RealtimePage from './pages/RealtimePage'
import RiwayatPage from './pages/RiwayatPage'
import GrafikPage from './pages/GrafikPage'
import InfoSensorPage from './pages/InfoSensorPage'
import PengaturanPage from './pages/PengaturanPage'
import logoStikom from './assets/logo-stikom.png'
import { useAuth } from './context/AuthContext'

export default function App() {
  const [page, setPage] = useState('Beranda')
  const [mobileOpen, setMobileOpen] = useState(false)
  const { isAdmin } = useAuth()

  // Jika bukan admin (tamu) atau admin baru saja logout, arahkan keluar dari halaman Pengaturan
  useEffect(() => {
    if (!isAdmin && page === 'Pengaturan') {
      setPage('Beranda')
    }
  }, [isAdmin, page])

  return (
    <div className="app-shell">
      <AdminLoginModal />
      <Sidebar
        page={page}
        setPage={setPage}
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
      />
      <main className="main-area">
        <Header setMobileOpen={setMobileOpen} />
        {page === 'Beranda' ? <Beranda /> :
          page === 'Data Real-time' ? <RealtimePage /> :
            page === 'Riwayat Data' ? <RiwayatPage /> :
              page === 'Grafik Kualitas Udara' ? <GrafikPage /> :
                page === 'Info Sensor & Sistem' ? <InfoSensorPage /> :
                  (page === 'Pengaturan' && isAdmin) ? <PengaturanPage /> :
                    <Beranda />}
        <footer className="app-footer">
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <img src={logoStikom} alt="STIKOM" style={{ width: 15, height: 15, objectFit: 'contain' }} />
            <span>AirWatch <b>·</b> STIKOM El Rahma Bogor</span>
          </span>
          <span>Bersih Udara, Sehat Bersama <i /></span>
        </footer>
      </main>
    </div>
  )
}
