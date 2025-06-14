import React, { useState } from 'react'
import { updateUserAttributes } from '../../services/firebase'
import { getLocationWithPermission, saveLocationPreference } from '../../services/geolocation'
import './Modals.css'

function AttributeSetupModal({ onComplete }) {
  const [step, setStep] = useState(1) // 1: 属性設定, 2: 位置情報許可
  const [gender, setGender] = useState('')
  const [birthYear, setBirthYear] = useState('')
  const [saving, setSaving] = useState(false)
  const [locationStatus, setLocationStatus] = useState('pending') // pending, granted, denied

  const handleSave = async () => {
    setSaving(true)
    try {
      const anonymousUserId = localStorage.getItem('anonymousUserId')
      if (anonymousUserId && (gender || birthYear)) {
        // birthYearを整数として保存
        const birthYearInt = birthYear ? parseInt(birthYear) : null
        await updateUserAttributes(anonymousUserId, { gender, birthYear: birthYearInt })
        localStorage.setItem('userAttributes', JSON.stringify({ gender, birthYear: birthYearInt }))
      }
      
      // ステップ2（位置情報許可）へ進む
      setSaving(false)
      setStep(2)
    } catch (error) {
      console.error('Error saving attributes:', error)
      setSaving(false)
      setStep(2) // エラーがあってもステップ2へ
    }
  }

  const handleSkip = () => {
    if (step === 1) {
      // 属性設定をスキップして位置情報許可へ
      setStep(2)
    } else {
      // 位置情報許可もスキップして完了
      onComplete()
    }
  }
  
  const handleLocationPermission = async () => {
    setSaving(true)
    try {
      const location = await getLocationWithPermission()
      
      if (location.error) {
        if (location.error === 'denied') {
          setLocationStatus('denied')
        } else {
          console.error('Location error:', location)
        }
      } else {
        saveLocationPreference(location)
        setLocationStatus('granted')
      }
    } catch (error) {
      console.error('Location permission error:', error)
      setLocationStatus('denied')
    } finally {
      setSaving(false)
      // 1秒後に自動的に完了
      setTimeout(() => {
        onComplete()
      }, 1000)
    }
  }

  return (
    <div className="modal-overlay">
      <div className="modal-container attribute-modal">
        {step === 1 ? (
          <>
            <h2>ユーザー属性の設定</h2>
            
            <div className="modal-content">
              <p className="modal-description">
                属性を設定すると、同じ属性の人の共有スキャンを見ることができます。
                （後から設定で変更できます）
              </p>
          
          <div className="attribute-group">
            <label>性別</label>
            <div className="radio-group">
              <label className="radio-label">
                <input
                  type="radio"
                  name="gender"
                  value="male"
                  checked={gender === 'male'}
                  onChange={(e) => setGender(e.target.value)}
                />
                <span>男性</span>
              </label>
              <label className="radio-label">
                <input
                  type="radio"
                  name="gender"
                  value="female"
                  checked={gender === 'female'}
                  onChange={(e) => setGender(e.target.value)}
                />
                <span>女性</span>
              </label>
              <label className="radio-label">
                <input
                  type="radio"
                  name="gender"
                  value="other"
                  checked={gender === 'other'}
                  onChange={(e) => setGender(e.target.value)}
                />
                <span>回答しない</span>
              </label>
            </div>
          </div>

          <div className="attribute-group">
            <label>生年</label>
            <div className="year-range-selector">
              <div className="decade-group">
                <span className="decade-label">2010年代</span>
                <div className="year-grid">
                  {[2015, 2014, 2013, 2012, 2011, 2010].map(year => (
                    <button
                      key={year}
                      type="button"
                      className={`year-button ${birthYear == year ? 'selected' : ''}`}
                      onClick={() => setBirthYear(year.toString())}
                    >
                      {year}
                    </button>
                  ))}
                </div>
              </div>
              <div className="decade-group">
                <span className="decade-label">2000年代</span>
                <div className="year-grid">
                  {[2009, 2008, 2007, 2006, 2005, 2004, 2003, 2002, 2001, 2000].map(year => (
                    <button
                      key={year}
                      type="button"
                      className={`year-button ${birthYear == year ? 'selected' : ''}`}
                      onClick={() => setBirthYear(year.toString())}
                    >
                      {year}
                    </button>
                  ))}
                </div>
              </div>
              <div className="decade-group">
                <span className="decade-label">1990年代</span>
                <div className="year-grid">
                  {[1999, 1998, 1997, 1996, 1995, 1994, 1993, 1992, 1991, 1990].map(year => (
                    <button
                      key={year}
                      type="button"
                      className={`year-button ${birthYear == year ? 'selected' : ''}`}
                      onClick={() => setBirthYear(year.toString())}
                    >
                      {year}
                    </button>
                  ))}
                </div>
              </div>
              <div className="decade-group">
                <span className="decade-label">1980年代</span>
                <div className="year-grid">
                  {[1989, 1988, 1987, 1986, 1985, 1984, 1983, 1982, 1981, 1980].map(year => (
                    <button
                      key={year}
                      type="button"
                      className={`year-button ${birthYear == year ? 'selected' : ''}`}
                      onClick={() => setBirthYear(year.toString())}
                    >
                      {year}
                    </button>
                  ))}
                </div>
              </div>
              <div className="decade-group">
                <span className="decade-label">1970年代</span>
                <div className="year-grid">
                  {[1979, 1978, 1977, 1976, 1975, 1974, 1973, 1972, 1971, 1970].map(year => (
                    <button
                      key={year}
                      type="button"
                      className={`year-button ${birthYear == year ? 'selected' : ''}`}
                      onClick={() => setBirthYear(year.toString())}
                    >
                      {year}
                    </button>
                  ))}
                </div>
              </div>
              <details className="other-years">
                <summary>その他の年代</summary>
                <div className="decade-group">
                  <span className="decade-label">1960年代</span>
                  <div className="year-grid">
                    {[1969, 1968, 1967, 1966, 1965, 1964, 1963, 1962, 1961, 1960].map(year => (
                      <button
                        key={year}
                        type="button"
                        className={`year-button ${birthYear == year ? 'selected' : ''}`}
                        onClick={() => setBirthYear(year.toString())}
                      >
                        {year}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="decade-group">
                  <span className="decade-label">1950年代</span>
                  <div className="year-grid">
                    {[1959, 1958, 1957, 1956, 1955, 1954, 1953, 1952, 1951, 1950].map(year => (
                      <button
                        key={year}
                        type="button"
                        className={`year-button ${birthYear == year ? 'selected' : ''}`}
                        onClick={() => setBirthYear(year.toString())}
                      >
                        {year}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="decade-group">
                  <span className="decade-label">1940年代</span>
                  <div className="year-grid">
                    {[1949, 1948, 1947, 1946, 1945, 1944, 1943, 1942, 1941, 1940].map(year => (
                      <button
                        key={year}
                        type="button"
                        className={`year-button ${birthYear == year ? 'selected' : ''}`}
                        onClick={() => setBirthYear(year.toString())}
                      >
                        {year}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="decade-group">
                  <span className="decade-label">1930年代</span>
                  <div className="year-grid">
                    {[1939, 1938, 1937, 1936, 1935, 1934, 1933, 1932, 1931, 1930].map(year => (
                      <button
                        key={year}
                        type="button"
                        className={`year-button ${birthYear == year ? 'selected' : ''}`}
                        onClick={() => setBirthYear(year.toString())}
                      >
                        {year}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="decade-group">
                  <span className="decade-label">1920年代</span>
                  <div className="year-grid">
                    {[1929, 1928, 1927, 1926, 1925, 1924, 1923, 1922, 1921, 1920].map(year => (
                      <button
                        key={year}
                        type="button"
                        className={`year-button ${birthYear == year ? 'selected' : ''}`}
                        onClick={() => setBirthYear(year.toString())}
                      >
                        {year}
                      </button>
                    ))}
                  </div>
                </div>
              </details>
            </div>
          </div>
        </div>
        
            <div className="modal-actions">
              <button 
                className="modal-skip-btn" 
                onClick={handleSkip}
                disabled={saving}
              >
                スキップ
              </button>
              <button 
                className="modal-save-btn" 
                onClick={handleSave}
                disabled={saving || (!gender && !birthYear)}
              >
                {saving ? '保存中...' : '次へ'}
              </button>
            </div>
          </>
        ) : (
          <>
            <h2>位置情報の使用許可</h2>
            
            <div className="modal-content">
              <div className="location-permission-content">
                {locationStatus === 'pending' ? (
                  <>
                    <div className="location-icon">
                      <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="#667eea" strokeWidth="2">
                        <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                        <circle cx="12" cy="10" r="3"></circle>
                      </svg>
                    </div>
                    <p className="modal-description">
                      位置情報を使用すると、お近くで共有されたQRコードを見つけやすくなります。
                    </p>
                    <p className="location-privacy">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
                        <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
                      </svg>
                      位置情報は端末内にのみ保存され、他のユーザーには公開されません
                    </p>
                  </>
                ) : locationStatus === 'granted' ? (
                  <>
                    <div className="location-icon success">
                      <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="#4caf50" strokeWidth="2">
                        <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
                        <polyline points="22 4 12 14.01 9 11.01"></polyline>
                      </svg>
                    </div>
                    <p className="modal-description">
                      位置情報の使用が許可されました
                    </p>
                  </>
                ) : (
                  <>
                    <div className="location-icon denied">
                      <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="#ff4444" strokeWidth="2">
                        <circle cx="12" cy="12" r="10"></circle>
                        <line x1="15" y1="9" x2="9" y2="15"></line>
                        <line x1="9" y1="9" x2="15" y2="15"></line>
                      </svg>
                    </div>
                    <p className="modal-description">
                      位置情報の使用が拒否されました
                    </p>
                    <p className="location-hint">
                      後から設定画面で変更できます
                    </p>
                  </>
                )}
              </div>
            </div>
            
            <div className="modal-actions">
              {locationStatus === 'pending' ? (
                <>
                  <button 
                    className="modal-skip-btn" 
                    onClick={handleSkip}
                    disabled={saving}
                  >
                    スキップ
                  </button>
                  <button 
                    className="modal-save-btn" 
                    onClick={handleLocationPermission}
                    disabled={saving}
                  >
                    {saving ? '確認中...' : '位置情報を許可'}
                  </button>
                </>
              ) : (
                <button 
                  className="modal-save-btn" 
                  onClick={onComplete}
                >
                  始める
                </button>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  )
}

export default AttributeSetupModal