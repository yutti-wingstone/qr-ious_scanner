import React, { useState, useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom'
import Header from './components/Layout/Header'
import Footer from './components/Layout/Footer'
import Scanner from './components/Scanner/Scanner'
import SharedScans from './components/SharedScans/SharedScans'
import History from './components/History/History'
import Settings from './components/Settings/Settings'
import MobileNav from './components/Layout/MobileNav'
import PromoPage from './components/PromoPage/PromoPage'
import LandingPage from './components/LandingPage/LandingPage'
import DisclaimerModal from './components/Modals/DisclaimerModal'
import AttributeSetupModal from './components/Modals/AttributeSetupModal'
import Contact from './components/Contact/Contact'
import PrivacyPolicy from './components/PrivacyPolicy/PrivacyPolicy'
import TermsOfService from './components/TermsOfService/TermsOfService'
import PWAUpdatePrompt from './components/PWAUpdatePrompt'
import AdminLogin from './components/AdminLogin/AdminLogin'
import AdminDashboard from './components/AdminDashboard/AdminDashboard'
import { AuthProvider, useAuth } from './contexts/AuthContext'

// 認証ガード用コンポーネント
function PrivateRoute({ children }) {
  const navigate = useNavigate()
  const disclaimerAccepted = localStorage.getItem('disclaimerAccepted')
  
  useEffect(() => {
    if (!disclaimerAccepted) {
      navigate('/')
    }
  }, [disclaimerAccepted, navigate])
  
  return disclaimerAccepted ? children : null
}

// 管理者用認証ガード
function AdminRoute({ children }) {
  const navigate = useNavigate()
  const { currentUser, isSuperAdmin, loading } = useAuth()
  
  useEffect(() => {
    if (!loading && (!currentUser || !isSuperAdmin())) {
      navigate('/admin')
    }
  }, [currentUser, isSuperAdmin, loading, navigate])
  
  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>認証を確認しています...</p>
      </div>
    )
  }
  
  return currentUser && isSuperAdmin() ? children : null
}

function AppContent() {
  const navigate = useNavigate()
  const location = useLocation()
  const [isMobile, setIsMobile] = useState(false)
  const [showDisclaimer, setShowDisclaimer] = useState(false)
  const [showAttributeSetup, setShowAttributeSetup] = useState(false)
  const [showFilterDrawer, setShowFilterDrawer] = useState(false)
  const [selectedFilter, setSelectedFilter] = useState(null)
  const [scanResult, setScanResult] = useState(null) // スキャン結果を保持

  // デバイス判定
  useEffect(() => {
    const checkDevice = () => {
      setIsMobile(window.innerWidth <= 768)
    }
    
    checkDevice()
    window.addEventListener('resize', checkDevice)
    
    return () => window.removeEventListener('resize', checkDevice)
  }, [])

  // アクティブタブの判定
  const getActiveTab = () => {
    const path = location.pathname
    if (path === '/scanner' || path === '/') return 'scanner'
    if (path.startsWith('/shared-scans')) return 'shared-scans'
    if (path === '/history') return 'history'
    if (path === '/settings') return 'settings'
    return 'scanner'
  }

  // スタンドアロンページかどうかを判定
  const isStandalonePage = () => {
    const path = location.pathname
    return path === '/contact' || path === '/privacy-policy' || path === '/terms-of-service' || path === '/' || path.startsWith('/admin')
  }

  // スタンドアロンページではbodyのクラスを制御
  useEffect(() => {
    if (isStandalonePage()) {
      document.body.classList.add('standalone-page')
    } else {
      document.body.classList.remove('standalone-page')
    }
    
    return () => {
      document.body.classList.remove('standalone-page')
    }
  }, [location.pathname])

  const handleDisclaimerAccept = () => {
    localStorage.setItem('disclaimerAccepted', 'true')
    setShowDisclaimer(false)
    
    const hasSetupAttributes = localStorage.getItem('attributeSetupCompleted')
    if (!hasSetupAttributes) {
      setShowAttributeSetup(true)
    } else {
      navigate('/scanner')
    }
  }

  const handleAttributeComplete = () => {
    localStorage.setItem('attributeSetupCompleted', 'true')
    setShowAttributeSetup(false)
    navigate('/scanner')
  }

  // ランディングページの場合は別レイアウト
  const isLandingPage = location.pathname === '/'
  const disclaimerAccepted = localStorage.getItem('disclaimerAccepted')
  
  if (isLandingPage) {
    return (
      <>
        <LandingPage onStartClick={() => setShowDisclaimer(true)} />
        
        {showDisclaimer && (
          <DisclaimerModal onAccept={handleDisclaimerAccept} />
        )}
        
        {showAttributeSetup && (
          <AttributeSetupModal onComplete={handleAttributeComplete} />
        )}
      </>
    )
  }

  // 管理者ページの場合は専用レイアウトを使用
  if (location.pathname.startsWith('/admin')) {
    return (
      <Routes>
        <Route path="/admin" element={<AdminLogin />} />
        <Route path="/admin/dashboard" element={
          <AdminRoute>
            <AdminDashboard />
          </AdminRoute>
        } />
        <Route path="/admin/dashboard/:tab" element={
          <AdminRoute>
            <AdminDashboard />
          </AdminRoute>
        } />
      </Routes>
    )
  }

  // スタンドアロンページの場合は異なるレイアウトを使用
  if (location.pathname === '/contact' || location.pathname === '/privacy-policy' || location.pathname === '/terms-of-service') {
    return (
      <>
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, zIndex: 100, width: '100%', overflow: 'hidden' }}>
          <Header 
            showFilterButton={false}
            onFilterClick={() => {}}
            selectedFilter={null}
          />
        </div>
        <div style={{ paddingTop: '70px', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
          <div style={{ flex: 1 }}>
            <Routes>
              <Route path="/contact" element={<Contact />} />
              <Route path="/privacy-policy" element={<PrivacyPolicy />} />
              <Route path="/terms-of-service" element={<TermsOfService />} />
            </Routes>
          </div>
          <Footer />
        </div>
      </>
    )
  }

  // アプリケーションのメインUI
  return (
    <div className="container">
      {/* ヘッダー */}
      <Header 
        showFilterButton={location.pathname === '/shared-scans'}
        onFilterClick={() => setShowFilterDrawer(!showFilterDrawer)}
        selectedFilter={selectedFilter}
      />
      
      {/* メインコンテンツ */}
      <main className={`main-content ${getActiveTab() === 'shared-scans' ? 'shared-scans-page' : ''} ${getActiveTab() === 'history' ? 'history-page' : ''}`}>
        <Routes>
          <Route path="/scanner" element={
            <PrivateRoute>
              <Scanner scanResult={scanResult} setScanResult={setScanResult} />
            </PrivateRoute>
          } />
          <Route path="/shared-scans" element={
            <PrivateRoute>
              <SharedScans 
                showFilterDrawer={showFilterDrawer}
                setShowFilterDrawer={setShowFilterDrawer}
                selectedFilter={selectedFilter}
                setSelectedFilter={setSelectedFilter}
              />
            </PrivateRoute>
          } />
          <Route path="/shared-scans/yours" element={
            <PrivateRoute>
              <SharedScans 
                showFilterDrawer={showFilterDrawer}
                setShowFilterDrawer={setShowFilterDrawer}
                selectedFilter={selectedFilter}
                setSelectedFilter={setSelectedFilter}
                defaultTab="yours"
              />
            </PrivateRoute>
          } />
          <Route path="/history" element={
            <PrivateRoute>
              <History />
            </PrivateRoute>
          } />
          <Route path="/settings" element={
            <PrivateRoute>
              <Settings />
            </PrivateRoute>
          } />
          <Route path="/contact" element={<Contact />} />
          <Route path="/privacy-policy" element={<PrivacyPolicy />} />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </main>

      {/* モバイルナビゲーション（アプリ内でのみ表示） */}
      {disclaimerAccepted && !isLandingPage && (
        <MobileNav activeTab={getActiveTab()} setActiveTab={(tab) => navigate(`/${tab}`)} />
      )}

      {/* モーダル（アプリ内での再表示用） */}
      {showDisclaimer && disclaimerAccepted && (
        <DisclaimerModal onAccept={handleDisclaimerAccept} />
      )}
      
      {showAttributeSetup && (
        <AttributeSetupModal onComplete={handleAttributeComplete} />
      )}
      
      {/* PWA更新プロンプト */}
      <PWAUpdatePrompt />
    </div>
  )
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App