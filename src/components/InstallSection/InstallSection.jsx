import React, { useState, useEffect } from 'react'
import './InstallSection.css'

function InstallSection() {
  const [deferredPrompt, setDeferredPrompt] = useState(null)
  const [isIOS, setIsIOS] = useState(false)
  const [isStandalone, setIsStandalone] = useState(false)
  const [isExpanded, setIsExpanded] = useState(false)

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

  const handleInstall = async () => {
    if (deferredPrompt && !isIOS) {
      // Android/Chrome
      deferredPrompt.prompt()
      const { outcome } = await deferredPrompt.userChoice
      
      if (outcome === 'accepted') {
        setDeferredPrompt(null)
      }
    }
  }

  if (isStandalone) {
    return (
      <div className="install-section installed">
        <div className="install-section-header">
          <div className="install-section-icon success">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polyline points="20 6 9 17 4 12"/>
            </svg>
          </div>
          <div>
            <h3>ホーム画面に追加済み</h3>
            <p>アプリとしてご利用いただいています</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className={`install-section ${isExpanded ? 'expanded' : ''}`}>
      <div className="install-section-header" onClick={() => setIsExpanded(!isExpanded)}>
        <div className="install-section-icon">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
            <path d="M9 9h6v6h-6z"/>
            <path d="M9 1v6"/>
            <path d="M15 1v6"/>
            <path d="M9 15v6"/>
            <path d="M15 15v6"/>
            <path d="M1 9h6"/>
            <path d="M1 15h6"/>
            <path d="M15 9h6"/>
            <path d="M15 15h6"/>
          </svg>
        </div>
        <div className="install-section-title">
          <h3>ホーム画面に追加</h3>
          {!isExpanded && <p>アプリのように快適にご利用いただけます</p>}
        </div>
        <div className="install-section-toggle">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polyline points={isExpanded ? "18 15 12 9 6 15" : "6 9 12 15 18 9"}/>
          </svg>
        </div>
      </div>

      {isExpanded && (
        <div className="install-content">
          <div className="install-benefits">
            <div className="benefit-item">
              <span className="benefit-icon">⚡</span>
              <div>
                <div className="benefit-title">高速起動</div>
                <div className="benefit-desc">ブラウザを開く必要がありません</div>
              </div>
            </div>
            <div className="benefit-item">
              <span className="benefit-icon">📱</span>
              <div>
                <div className="benefit-title">アプリライクな体験</div>
                <div className="benefit-desc">フルスクリーンで利用できます</div>
              </div>
            </div>
            <div className="benefit-item">
              <span className="benefit-icon">🔔</span>
              <div>
                <div className="benefit-title">オフライン対応</div>
                <div className="benefit-desc">ネットワークがなくても基本機能が使えます</div>
              </div>
            </div>
          </div>

          {!isIOS && deferredPrompt && (
            <div className="install-actions">
              <button className="install-primary-btn" onClick={handleInstall}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                  <polyline points="7 10 12 15 17 10"/>
                  <line x1="12" y1="15" x2="12" y2="3"/>
                </svg>
                今すぐ追加する
              </button>
            </div>
          )}

          {/* 手順を直接表示 */}
          <div className="install-instructions">
            <h4>ホーム画面に追加する手順</h4>
          
          <div className="instruction-steps">
            {isIOS ? (
              // iOS用の手順
              <>
                <div className="instruction-step">
                  <div className="step-number">1</div>
                  <div className="step-content">
                    <div className="step-title">共有ボタンをタップ</div>
                    <div className="step-desc">
                      画面下部の共有ボタン 
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/>
                        <polyline points="16 6 12 2 8 6"/>
                        <line x1="12" y1="2" x2="12" y2="15"/>
                      </svg>
                      をタップしてください
                    </div>
                  </div>
                </div>
                
                <div className="instruction-step">
                  <div className="step-number">2</div>
                  <div className="step-content">
                    <div className="step-title">「ホーム画面に追加」を選択</div>
                    <div className="step-desc">メニューから「ホーム画面に追加」を見つけてタップ</div>
                  </div>
                </div>
                
                <div className="instruction-step">
                  <div className="step-number">3</div>
                  <div className="step-content">
                    <div className="step-title">「追加」をタップ</div>
                    <div className="step-desc">確認画面で「追加」をタップして完了</div>
                  </div>
                </div>
              </>
            ) : (
              // Android/その他のブラウザ用の手順
              <>
                <div className="instruction-step">
                  <div className="step-number">1</div>
                  <div className="step-content">
                    <div className="step-title">メニューボタンをタップ</div>
                    <div className="step-desc">
                      ブラウザの右上にあるメニューボタン（⋮）をタップしてください
                    </div>
                  </div>
                </div>
                
                <div className="instruction-step">
                  <div className="step-number">2</div>
                  <div className="step-content">
                    <div className="step-title">「ホーム画面に追加」を選択</div>
                    <div className="step-desc">メニューから「ホーム画面に追加」または「アプリをインストール」を選択</div>
                  </div>
                </div>
                
                <div className="instruction-step">
                  <div className="step-number">3</div>
                  <div className="step-content">
                    <div className="step-title">「追加」をタップ</div>
                    <div className="step-desc">確認画面で「追加」または「インストール」をタップして完了</div>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
        </div>
      )}
    </div>
  )
}

export default InstallSection