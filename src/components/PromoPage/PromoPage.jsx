import React, { useEffect, useState } from 'react'

function PromoPage() {
  const [currentSlide, setCurrentSlide] = useState(0)
  
  const features = [
    { icon: '📱', title: 'かんたんスキャン', desc: 'カメラをかざすだけで、瞬時にQRコードを読み取り' },
    { icon: '⚡', title: '今すぐシェア', desc: '発見したQRコードを、ワンタップでみんなと共有' },
    { icon: '🏆', title: '発見者ランキング', desc: 'あなたが何番目の発見者か、リアルタイムで表示' }
  ]
  
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % features.length)
    }, 3000)
    return () => clearInterval(timer)
  }, [features.length])
  
  return (
    <div className="promo-page">
      <header className="promo-header">
        <div className="promo-nav">
          <h1 className="promo-logo">
            <span className="lightning-icon">⚡</span>
            QR-ious Scanner
          </h1>
        </div>
      </header>
      
      <main className="promo-main">
        <section className="hero-section">
          <div className="hero-content">
            <h2 className="hero-title">
              みんなでQRコードの<br/>
              発見をシェアしよう！
            </h2>
            <p className="hero-subtitle">
              街で見つけたQRコードを<br/>
              リアルタイムで共有する新しい体験
            </p>
          </div>
          
          <div className="hero-visual">
            <div className="phone-mockup">
              <div className="phone-screen">
                <div className="demo-scanner">
                  <div className="scan-line"></div>
                  <div className="corner-marker top-left"></div>
                  <div className="corner-marker top-right"></div>
                  <div className="corner-marker bottom-left"></div>
                  <div className="corner-marker bottom-right"></div>
                </div>
              </div>
            </div>
          </div>
        </section>
        
        <section className="features-section">
          <h3 className="section-title">3つの特徴</h3>
          
          {/* モバイル用カルーセル */}
          <div className="features-carousel">
            <div className="features-track" style={{ transform: `translateX(-${currentSlide * 100}%)` }}>
              {features.map((feature, index) => (
                <div key={index} className="feature-slide">
                  <div className="feature-icon">{feature.icon}</div>
                  <h4>{feature.title}</h4>
                  <p>{feature.desc}</p>
                </div>
              ))}
            </div>
          </div>
          
          <div className="carousel-indicators">
            {features.map((_, index) => (
              <button
                key={index}
                className={`indicator ${index === currentSlide ? 'active' : ''}`}
                onClick={() => setCurrentSlide(index)}
                aria-label={`スライド ${index + 1}`}
              />
            ))}
          </div>
          
        </section>
        
        <section className="cta-section">
          <div className="cta-content">
            <h3>今すぐ始めよう</h3>
            <p>インストール不要ですぐに使える</p>
            <button className="cta-button" onClick={() => window.location.href = '/'}>
              QRスキャナーを起動
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M5 12h14M12 5l7 7-7 7"/>
              </svg>
            </button>
          </div>
          
          <div className="app-features">
            <div className="app-feature">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                <circle cx="12" cy="10" r="3"></circle>
              </svg>
              <span>位置情報で近くの発見</span>
            </div>
            <div className="app-feature">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                <circle cx="9" cy="7" r="4"></circle>
                <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
                <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
              </svg>
              <span>同じ属性の人の発見</span>
            </div>
            <div className="app-feature">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
                <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
              </svg>
              <span>プライバシー保護</span>
            </div>
          </div>
        </section>
      </main>
      
      <footer className="promo-footer">
        <p>© 2024 QR-ious Scanner</p>
        <p className="footer-tagline">みんなでつくる発見の輪</p>
      </footer>
    </div>
  )
}

export default PromoPage