import React, { useState, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { 
  getRecentSharedScans, 
  getUserSharedScans, 
  getSameAttributeSharedScans,
  getUserStatistics,
  getGlobalStatistics,
  getUserRankings
} from '../../services/firebase'
import UrlStatisticsModal from '../Modals/UrlStatisticsModal'
import './SharedScans.css'

function SharedScans({ showFilterDrawer, setShowFilterDrawer, selectedFilter, setSelectedFilter, defaultTab = 'everyone' }) {
  const navigate = useNavigate()
  const location = useLocation()
  const [activeTab, setActiveTab] = useState(defaultTab)
  const [sharedScans, setSharedScans] = useState([])
  const [loading, setLoading] = useState(true)
  const [sortBy, setSortBy] = useState('newest') // newest, mostScanned
  const [statsPeriod, setStatsPeriod] = useState('today') // today, month, year
  const [stats, setStats] = useState({
    today: { total: 0, userTotal: 0, ranking: null, rankChange: null },
    month: { total: 0, userTotal: 0, ranking: null, rankChange: null },
    year: { total: 0, userTotal: 0, ranking: null, rankChange: null }
  })
  const anonymousUserId = localStorage.getItem('anonymousUserId')
  const [selectedScan, setSelectedScan] = useState(null)
  const [showStatsModal, setShowStatsModal] = useState(false)
  
  // タブ切り替え時にURLを更新
  const handleTabChange = (tab) => {
    setActiveTab(tab)
    if (tab === 'yours') {
      navigate('/shared-scans/yours')
    } else {
      navigate('/shared-scans')
    }
  }

  useEffect(() => {
    loadSharedScans()
  }, [activeTab, selectedFilter])
  
  useEffect(() => {
    // TODO: Load statistics from Firebase
    loadStatistics()
  }, [activeTab, anonymousUserId])

  useEffect(() => {
    if (sortBy) {
      loadSharedScans()
    }
  }, [sortBy])

  const loadSharedScans = async () => {
    setLoading(true)
    try {
      let data = []
      
      // 同じ属性フィルターが選択されている場合の特別処理
      if (selectedFilter === 'sameAttributes') {
        if (anonymousUserId) {
          data = await getSameAttributeSharedScans(anonymousUserId, 20)
        }
      } else {
        // 通常のタブ処理
        switch (activeTab) {
          case 'everyone':
            data = await getRecentSharedScans(20)
            break
          case 'yours':
            if (anonymousUserId) {
              data = await getUserSharedScans(anonymousUserId, 20)
            }
            break
        }
        
        // スキャン数フィルタリング適用
        if (selectedFilter && typeof selectedFilter === 'number' && data.length > 0) {
          data = data.filter(scan => 
            scan.scanCount && scan.scanCount >= selectedFilter
          )
        }
      }
      
      // ソート適用
      const sortedData = sortSharedScans(data, sortBy)
      setSharedScans(sortedData)
    } catch (error) {
      console.error('Error loading shared scans:', error)
    } finally {
      setLoading(false)
    }
  }
  
  const loadStatistics = async () => {
    try {
      if (activeTab === 'everyone') {
        // グローバル統計を取得
        let globalStats = { daily: {}, monthly: {}, yearly: {} }
        try {
          globalStats = await getGlobalStatistics()
        } catch (error) {
          console.error('Failed to load global statistics:', error)
        }
        
        setStats({
          today: { 
            total: globalStats.daily?.total || 0,
            userTotal: null,
            ranking: null,
            rankChange: null
          },
          month: { 
            total: globalStats.monthly?.total || 0,
            userTotal: null,
            ranking: null,
            rankChange: null
          },
          year: { 
            total: globalStats.yearly?.total || 0,
            userTotal: null,
            ranking: null,
            rankChange: null
          }
        })
      } else if (activeTab === 'yours' && anonymousUserId) {
        // ユーザー統計とランキングを取得
        const [userStats, userRankings] = await Promise.all([
          getUserStatistics(anonymousUserId),
          getUserRankings(anonymousUserId)
        ])
        
        // ランクの変化を計算
        const calculateRankChange = (current, previous) => {
          if (!current || !previous) return null
          return previous - current // 前回より順位が上がった場合は正の値
        }
        
        setStats({
          today: { 
            total: null,
            userTotal: userStats.daily?.total || 0,
            ranking: userRankings.daily?.rank || null,
            rankChange: calculateRankChange(
              userRankings.daily?.rank,
              userRankings.daily?.previousRank
            )
          },
          month: { 
            total: null,
            userTotal: userStats.monthly?.total || 0,
            ranking: userRankings.monthly?.rank || null,
            rankChange: calculateRankChange(
              userRankings.monthly?.rank,
              userRankings.monthly?.previousRank
            )
          },
          year: { 
            total: null,
            userTotal: userStats.yearly?.total || 0,
            ranking: userRankings.yearly?.rank || null,
            rankChange: calculateRankChange(
              userRankings.yearly?.rank,
              userRankings.yearly?.previousRank
            )
          }
        })
      }
    } catch (error) {
      console.error('Error loading statistics:', error)
      // エラー時はデフォルト値を設定
      setStats({
        today: { total: 0, userTotal: 0, ranking: null, rankChange: null },
        month: { total: 0, userTotal: 0, ranking: null, rankChange: null },
        year: { total: 0, userTotal: 0, ranking: null, rankChange: null }
      })
    }
  }
  
  const sortSharedScans = (data, sortType) => {
    const sorted = [...data]
    switch (sortType) {
      case 'mostScanned':
        return sorted.sort((a, b) => (b.scanCount || 0) - (a.scanCount || 0))
      case 'newest':
      default:
        return sorted // Already sorted by timestamp from Firebase
    }
  }
  
  const filterOptions = [
    { value: null, label: 'すべて' },
    { value: 'sameAttributes', label: '同じ属性の人', type: 'attribute' },
    { value: 1, label: '1人以上' },
    { value: 3, label: '3人以上' },
    { value: 10, label: '10人以上' },
    { value: 30, label: '30人以上' },
    { value: 50, label: '50人以上' },
    { value: 100, label: '100人以上' },
    { value: 500, label: '500人以上' }
  ]

  const formatTimestamp = (timestamp) => {
    if (!timestamp) return ''
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp)
    const now = new Date()
    const diff = now - date
    const hours = Math.floor(diff / (1000 * 60 * 60))
    const days = Math.floor(hours / 24)
    
    if (days > 0) return `${days}日前`
    if (hours > 0) return `${hours}時間前`
    const minutes = Math.floor(diff / (1000 * 60))
    if (minutes > 0) return `${minutes}分前`
    return 'たった今'
  }

  const getAttributeDisplay = (scan) => {
    if (!scan.gender && !scan.birthYear) return ''
    const parts = []
    if (scan.gender) {
      parts.push(scan.gender === 'male' ? '男性' : scan.gender === 'female' ? '女性' : 'その他')
    }
    if (scan.birthYear) {
      const currentYear = new Date().getFullYear()
      const age = currentYear - scan.birthYear
      const ageGroup = age < 20 ? '10代' : age < 30 ? '20代' : age < 40 ? '30代' : age < 50 ? '40代' : age < 60 ? '50代' : '60代以上'
      parts.push(ageGroup)
    }
    return parts.join(' / ')
  }

  return (
    <div className="shared-scans-container">
      <div className="shared-scans-tabs">
        <button 
          className={`shared-scans-tab ${activeTab === 'everyone' ? 'active' : ''}`}
          onClick={() => handleTabChange('everyone')}
        >
          みんなのスキャン
        </button>
        <button 
          className={`shared-scans-tab ${activeTab === 'yours' ? 'active' : ''}`}
          onClick={() => handleTabChange('yours')}
        >
          あなたのスキャン
        </button>
      </div>
      
      {/* 統計情報表示 */}
      {activeTab === 'yours' && (
        <div className="stats-container">
          <div className="stats-period-tabs">
            <button 
              className={`stats-period-tab ${statsPeriod === 'today' ? 'active' : ''}`}
              onClick={() => setStatsPeriod('today')}
            >
              今日
            </button>
            <button 
              className={`stats-period-tab ${statsPeriod === 'month' ? 'active' : ''}`}
              onClick={() => setStatsPeriod('month')}
            >
              今月
            </button>
            <button 
              className={`stats-period-tab ${statsPeriod === 'year' ? 'active' : ''}`}
              onClick={() => setStatsPeriod('year')}
            >
              今年
            </button>
          </div>
          
          <div className="stats-content">
            <div className="stats-item">
              <div className="stats-number">{(stats[statsPeriod].userTotal || 0).toLocaleString()}</div>
              <div className="stats-label">総スキャン数</div>
            </div>
            
            {stats[statsPeriod].ranking && (
              <div className="stats-item">
                <div className="stats-number">
                  {stats[statsPeriod].ranking}位
                  {stats[statsPeriod].rankChange !== null && stats[statsPeriod].rankChange !== 0 && (
                    <span className={`rank-change ${stats[statsPeriod].rankChange > 0 ? 'up' : 'down'}`}>
                      {stats[statsPeriod].rankChange > 0 ? '↑' : '↓'}
                      {Math.abs(stats[statsPeriod].rankChange)}
                    </span>
                  )}
                </div>
                <div className="stats-label">ランキング</div>
              </div>
            )}
          </div>
        </div>
      )}
      
      {/* みんなの共有スキャンの統計（ランキングなし） */}
      {activeTab === 'everyone' && (
        <div className="stats-container simple">
          <div className="stats-period-tabs">
            <button 
              className={`stats-period-tab ${statsPeriod === 'today' ? 'active' : ''}`}
              onClick={() => setStatsPeriod('today')}
            >
              今日
            </button>
            <button 
              className={`stats-period-tab ${statsPeriod === 'month' ? 'active' : ''}`}
              onClick={() => setStatsPeriod('month')}
            >
              今月
            </button>
            <button 
              className={`stats-period-tab ${statsPeriod === 'year' ? 'active' : ''}`}
              onClick={() => setStatsPeriod('year')}
            >
              今年
            </button>
          </div>
          
          <div className="stats-content">
            <div className="stats-item">
              <div className="stats-number">{(stats[statsPeriod].total || 0).toLocaleString()}</div>
              <div className="stats-label">総スキャン数</div>
            </div>
          </div>
        </div>
      )}
      
      {/* ソートオプション */}
      <div className="sort-container">
        <div className="sort-buttons">
          <button 
            className={`sort-button ${sortBy === 'newest' ? 'active' : ''}`}
            onClick={() => {
              setSortBy('newest')
              loadSharedScans()
            }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M3 12l2-2m0 0l2-2m-2 2l-2-2m2 2v10"/>
              <path d="M21 12l-2 2m0 0l-2 2m2-2l2 2m-2-2V4"/>
            </svg>
            新着順
          </button>
          <button 
            className={`sort-button ${sortBy === 'mostScanned' ? 'active' : ''}`}
            onClick={() => {
              setSortBy('mostScanned')
              loadSharedScans()
            }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M19 9l-7 7-7-7"/>
            </svg>
            スキャン数順
          </button>
        </div>
      </div>
      
      {/* フィルタードロワー */}
      {showFilterDrawer && (
        <>
          <div className="drawer-overlay" onClick={() => setShowFilterDrawer(false)} />
          <div className="filter-drawer">
            <div className="drawer-header">
              <h3>スキャン数でフィルター</h3>
              <button 
                className="drawer-close"
                onClick={() => setShowFilterDrawer(false)}
              >
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="18" y1="6" x2="6" y2="18"></line>
                  <line x1="6" y1="6" x2="18" y2="18"></line>
                </svg>
              </button>
            </div>
            <div className="filter-options">
              {filterOptions.map(option => (
                <button
                  key={option.value}
                  className={`filter-option ${selectedFilter === option.value ? 'active' : ''}`}
                  onClick={() => {
                    setSelectedFilter(option.value)
                    setShowFilterDrawer(false)
                  }}
                >
                  <span className="filter-label">{option.label}</span>
                  {option.value !== null && option.type !== 'attribute' && (
                    <span className="filter-description">
                      {option.value}人以上がスキャンしたQRコード
                    </span>
                  )}
                  {option.type === 'attribute' && (
                    <span className="filter-description">
                      あなたと同じ属性の人がスキャンしたQRコード
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>
        </>
      )}

      <div className="shared-scans-list">
        {loading ? (
          <div className="loading">読み込み中...</div>
        ) : sharedScans.length === 0 ? (
          <div className="no-shared-scans">
            {selectedFilter === 'sameAttributes' ? '同じ属性の人の共有スキャンがまだありません' :
             activeTab === 'everyone' ? 'まだ共有スキャンがありません' :
             activeTab === 'yours' ? 'あなたの共有スキャンがまだありません' :
             'まだ共有スキャンがありません'}
          </div>
        ) : (
          sharedScans.map((scan, index) => {
            const isURL = scan.content && (scan.content.startsWith('http://') || scan.content.startsWith('https://'))
            
            return (
              <div 
                key={scan.id || index} 
                className="shared-scan-item"
                onClick={() => {
                  if (isURL) {
                    setSelectedScan(scan)
                    setShowStatsModal(true)
                  }
                }}
                style={{ cursor: isURL ? 'pointer' : 'default' }}
              >
                <div className="shared-scan-content">
                  {isURL ? (
                    <div className="shared-scan-preview">
                      <div className="shared-scan-image-wrapper">
                        {scan.ogImage ? (
                          activeTab === 'yours' ? (
                            <a 
                              href={scan.content}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="shared-scan-image-container"
                            >
                              <img 
                                src={scan.ogImage} 
                                alt={scan.title || 'プレビュー'}
                                className="shared-scan-image"
                                onError={(e) => {
                                  e.target.style.display = 'none'
                                  e.target.parentElement.classList.add('no-image')
                                }}
                              />
                              <div className="shared-scan-image-placeholder">
                                <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                  <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
                                  <circle cx="8.5" cy="8.5" r="1.5"></circle>
                                  <polyline points="21 15 16 10 5 21"></polyline>
                                </svg>
                              </div>
                            </a>
                          ) : (
                            <div className="shared-scan-image-container">
                              <img 
                                src={scan.ogImage} 
                                alt={scan.title || 'プレビュー'}
                                className="shared-scan-image"
                                onError={(e) => {
                                  e.target.style.display = 'none'
                                  e.target.parentElement.classList.add('no-image')
                                }}
                              />
                              <div className="shared-scan-image-placeholder">
                                <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                  <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
                                  <circle cx="8.5" cy="8.5" r="1.5"></circle>
                                  <polyline points="21 15 16 10 5 21"></polyline>
                                </svg>
                              </div>
                            </div>
                          )
                        ) : (
                          <div className="shared-scan-image-container no-image">
                            <div className="shared-scan-image-placeholder">
                              <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
                                <circle cx="8.5" cy="8.5" r="1.5"></circle>
                                <polyline points="21 15 16 10 5 21"></polyline>
                              </svg>
                            </div>
                          </div>
                        )}
                        {scan.scanCount && scan.scanCount > 0 && (
                          <div className={`shared-scan-badge-bottom ${
                            scan.scanCount >= 1000 ? 'badge-hot' : 
                            scan.scanCount >= 100 ? 'badge-popular' : ''
                          }`}>
                            <div className="scan-badge-number">{scan.scanCount.toLocaleString()}</div>
                            <div className="scan-badge-label">スキャン</div>
                          </div>
                        )}
                      </div>
                      <div className="shared-scan-info">
                        {activeTab === 'yours' ? (
                          <a 
                            href={scan.content}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="shared-scan-title-link"
                          >
                            <div className="shared-scan-title">{scan.title || 'タイトルなし'}</div>
                          </a>
                        ) : (
                          <div className="shared-scan-title">{scan.title || 'タイトルなし'}</div>
                        )}
                        {scan.description && (
                          <p className="shared-scan-description" title={scan.description}>
                            {scan.description}
                          </p>
                        )}
                        {activeTab === 'yours' && (
                          <a 
                            href={scan.content}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="shared-scan-url-link"
                          >
                            <div className="shared-scan-url">
                              {scan.content}
                            </div>
                          </a>
                        )}
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="shared-scan-title">{scan.title || 'タイトルなし'}</div>
                      {activeTab === 'yours' && (
                        <div className="shared-scan-url">{scan.content}</div>
                      )}
                    </>
                  )}
                </div>
                <div className="shared-scan-time">{formatTimestamp(scan.timestamp)}</div>
              </div>
            )
          })
        )}
      </div>
      
      {showStatsModal && selectedScan && (
        <UrlStatisticsModal
          url={selectedScan.finalUrl || selectedScan.content}
          title={selectedScan.title}
          onClose={() => {
            setShowStatsModal(false)
            setSelectedScan(null)
          }}
        />
      )}
    </div>
  )
}

export default SharedScans