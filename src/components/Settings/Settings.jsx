import React, { useState, useEffect } from 'react'
import { updateUserAttributes } from '../../services/firebase'
import { getPermissionStatus, requestLocationPermission } from '../../services/geolocation'
import InstallSection from '../InstallSection/InstallSection'
import './Settings.css'
import packageJson from '../../../package.json'

function Settings() {
  const [gender, setGender] = useState('')
  const [birthYear, setBirthYear] = useState('')
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [locationStatus, setLocationStatus] = useState('checking')

  useEffect(() => {
    const savedAttributes = localStorage.getItem('userAttributes')
    if (savedAttributes) {
      const { gender, birthYear, ageGroup } = JSON.parse(savedAttributes)
      setGender(gender || '')
      // 既存のageGroupデータがある場合は生年に変換（移行期間の対応）
      if (ageGroup && !birthYear) {
        // 年齢層から推定生年を設定（例：20代なら1995年）
        const ageMap = {
          '10代': 2010,
          '20代': 2000,
          '30代': 1990,
          '40代': 1980,
          '50代': 1970,
          '60代以上': 1960
        }
        setBirthYear(ageMap[ageGroup] || '')
      } else {
        // birthYearが整数で保存されている場合も文字列に変換して表示
        setBirthYear(birthYear ? birthYear.toString() : '')
      }
    }
    
    // 位置情報の許可状態を確認
    checkLocationPermission()
  }, [])
  
  const checkLocationPermission = async () => {
    const status = await getPermissionStatus()
    setLocationStatus(status)
  }

  const handleSave = async () => {
    if (!gender && !birthYear) {
      setMessage('少なくとも1つの属性を選択してください')
      setTimeout(() => setMessage(''), 3000)
      return
    }

    setSaving(true)
    try {
      const anonymousUserId = localStorage.getItem('anonymousUserId')
      if (anonymousUserId) {
        // birthYearを整数として保存
        const birthYearInt = birthYear ? parseInt(birthYear) : null
        await updateUserAttributes(anonymousUserId, { gender, birthYear: birthYearInt })
        localStorage.setItem('userAttributes', JSON.stringify({ gender, birthYear: birthYearInt }))
      }
      
      setMessage('設定を保存しました')
      setTimeout(() => setMessage(''), 3000)
    } catch (error) {
      console.error('Error saving attributes:', error)
      setMessage('保存に失敗しました')
      setTimeout(() => setMessage(''), 3000)
    } finally {
      setSaving(false)
    }
  }

  const clearSettings = () => {
    if (confirm('設定をリセットしますか？')) {
      setGender('')
      setBirthYear('')
      localStorage.removeItem('userAttributes')
      setMessage('設定をリセットしました')
      setTimeout(() => setMessage(''), 3000)
    }
  }

  const resetApp = () => {
    if (confirm('アプリをリセットしますか？\n\nこの操作により以下のデータが削除されます：\n・利用規約の同意状態\n・ユーザー属性設定\n・スキャン履歴\n・その他すべてのローカルデータ\n\nこの操作は取り消せません。')) {
      // すべてのローカルストレージデータを削除
      localStorage.clear()
      
      // ページをリロードして初期状態に戻す
      window.location.reload()
    }
  }
  
  const handleLocationPermission = async () => {
    setSaving(true)
    try {
      const location = await requestLocationPermission()
      if (!location.error) {
        setLocationStatus('granted')
        setMessage('位置情報の使用を許可しました')
      } else {
        setLocationStatus('denied')
        setMessage('位置情報の使用が拒否されました')
      }
    } catch (error) {
      console.error('Location permission error:', error)
      setMessage('位置情報の取得に失敗しました')
    } finally {
      setSaving(false)
      setTimeout(() => setMessage(''), 3000)
    }
  }

  return (
    <div className="settings-container">
      <h2>設定</h2>
      
      <InstallSection />
      
      <div className="settings-section">
        <h3>ユーザー属性</h3>
        <p className="settings-description">
          属性を設定すると、同じ属性の人の共有スキャンを見ることができます。
          生年は年代の近い人とのマッチングに使用されます。
        </p>
        
        <div className="setting-group">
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

        <div className="setting-group">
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

        <div className="settings-actions">
          <button 
            className="save-btn" 
            onClick={handleSave}
            disabled={saving}
          >
            {saving ? '保存中...' : '保存'}
          </button>
          <button 
            className="reset-btn" 
            onClick={clearSettings}
          >
            リセット
          </button>
        </div>

        {message && (
          <div className={`settings-message ${message.includes('失敗') ? 'error' : 'success'}`}>
            {message}
          </div>
        )}
      </div>

      <div className="settings-section">
        <h3>位置情報</h3>
        <p className="settings-description">
          位置情報を使用すると、より正確な地域の共有スキャンを見つけることができます。
        </p>
        
        <div className="location-permission-status">
          {locationStatus === 'granted' ? (
            <div className="permission-status granted">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#4caf50" strokeWidth="2">
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
                <polyline points="22 4 12 14.01 9 11.01"></polyline>
              </svg>
              <span>位置情報の使用が許可されています</span>
            </div>
          ) : locationStatus === 'denied' ? (
            <div className="permission-status denied">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#ff4444" strokeWidth="2">
                <circle cx="12" cy="12" r="10"></circle>
                <line x1="15" y1="9" x2="9" y2="15"></line>
                <line x1="9" y1="9" x2="15" y2="15"></line>
              </svg>
              <span>位置情報の使用が拒否されています</span>
            </div>
          ) : locationStatus === 'prompt' ? (
            <div className="permission-status prompt">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#ff8c00" strokeWidth="2">
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                <circle cx="12" cy="10" r="3"></circle>
              </svg>
              <span>位置情報の使用が設定されていません</span>
            </div>
          ) : locationStatus === 'unsupported' ? (
            <div className="permission-status unsupported">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#999" strokeWidth="2">
                <circle cx="12" cy="12" r="10"></circle>
                <line x1="8" y1="12" x2="16" y2="12"></line>
              </svg>
              <span>このブラウザでは位置情報を利用できません</span>
            </div>
          ) : (
            <div className="permission-status checking">
              <span>確認中...</span>
            </div>
          )}
        </div>
        
        {(locationStatus === 'prompt' || locationStatus === 'denied') && (
          <div className="settings-actions">
            <button 
              className="location-permission-btn" 
              onClick={handleLocationPermission}
              disabled={saving}
            >
              {saving ? '確認中...' : '位置情報を許可'}
            </button>
          </div>
        )}
        
        <div className="location-privacy-note">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
            <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
          </svg>
          <span>位置情報は端末内にのみ保存され、他のユーザーには公開されません</span>
        </div>
      </div>

      <div className="settings-section">
        <h3>アプリについて</h3>
        <div className="about-content">
          <p>QR-ious Scanner</p>
          <p className="version">Version {packageJson.version}</p>
          <p className="copyright">© 2024 QR-ious Scanner</p>
        </div>
      </div>

      {/* 開発環境でのみ表示 */}
      {(window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') && (
        <div className="settings-section dev-only">
          <h3>開発者オプション</h3>
          <div className="data-management">
            <button 
              className="reset-app-btn" 
              onClick={resetApp}
            >
              アプリをリセット（開発用）
            </button>
            <p className="reset-description">
              利用規約の同意状態を含む、すべてのローカルデータを削除します
            </p>
          </div>
        </div>
      )}
    </div>
  )
}

export default Settings