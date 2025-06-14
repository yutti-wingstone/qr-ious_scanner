import React, { useState, useEffect } from 'react'
import './InstallBanner.css'

function InstallBanner({ show, onDismiss }) {
  const [isVisible, setIsVisible] = useState(false)
  const [deferredPrompt, setDeferredPrompt] = useState(null)
  const [isIOS, setIsIOS] = useState(false)
  const [isStandalone, setIsStandalone] = useState(false)

  useEffect(() => {
    // デバイス判定
    const iOS = /iPad|iPhone|iPod/.test(navigator.userAgent)
    setIsIOS(iOS)

    // PWAモードかチェック
    const standalone = window.navigator.standalone || window.matchMedia('(display-mode: standalone)').matches
    setIsStandalone(standalone)

    // beforeinstallpromptイベントをキャッチ
    const handleBeforeInstallPrompt = (e) => {
      e.preventDefault()
      setDeferredPrompt(e)
    }

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt)

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt)
    }
  }, [])

  useEffect(() => {
    console.log('InstallBanner useEffect:', { show, isStandalone })
    if (show && !isStandalone) {
      console.log('Starting banner timers')
      // 2秒後にスライドイン
      const timer = setTimeout(() => {
        console.log('Setting banner visible')
        setIsVisible(true)
      }, 2000)

      // 8秒後に自動フェードアウト
      const autoHideTimer = setTimeout(() => {
        handleDismiss()
      }, 8000)

      return () => {
        clearTimeout(timer)
        clearTimeout(autoHideTimer)
      }
    }
  }, [show, isStandalone])

  const handleInstall = async () => {
    if (deferredPrompt && !isIOS) {
      // Android/Chrome
      deferredPrompt.prompt()
      const { outcome } = await deferredPrompt.userChoice
      
      if (outcome === 'accepted') {
        setDeferredPrompt(null)
        handleDismiss()
      }
    } else {
      // iOSまたはその他の場合は設定画面へ誘導
      handleDismiss()
      // 設定画面への誘導メッセージを表示
      setTimeout(() => {
        alert('設定画面でホーム画面追加の詳しい手順をご確認いただけます')
      }, 500)
    }
  }

  const handleDismiss = () => {
    setIsVisible(false)
    setTimeout(() => {
      onDismiss()
      // 24時間表示しない
      localStorage.setItem('installBannerDismissed', Date.now().toString())
    }, 300)
  }

  // 既にPWAモードまたは24時間以内に非表示にした場合は表示しない
  const dismissedTime = localStorage.getItem('installBannerDismissed')
  const shouldHide = dismissedTime && (Date.now() - parseInt(dismissedTime)) < 24 * 60 * 60 * 1000

  if (!show || isStandalone || shouldHide) {
    return null
  }

  return (
    <div className={`install-banner ${isVisible ? 'visible' : ''}`}>
      <div className="install-banner-content">
        <div className="install-banner-icon">
          📱
        </div>
        <div className="install-banner-text">
          <div className="install-banner-title">便利でしたか？</div>
          <div className="install-banner-subtitle">ホーム画面に追加していつでも素早くアクセス！</div>
        </div>
        <div className="install-banner-actions">
          <button className="install-banner-btn primary" onClick={handleInstall}>
            追加する
          </button>
          <button className="install-banner-btn secondary" onClick={handleDismiss}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="18" y1="6" x2="6" y2="18"/>
              <line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>
      </div>
    </div>
  )
}

export default InstallBanner