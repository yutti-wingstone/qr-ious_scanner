import React, { useState, useEffect } from 'react'
import { Link, useParams, useNavigate } from 'react-router-dom'
import './AdminDashboard.css'
import { formatNumber, formatPercentage, formatDate, formatDateRange } from '../../utils/formatters'
import UserBehaviorSection from './sections/UserBehaviorSection'
import GeographicSection from './sections/GeographicSection'
import DemographicSection from './sections/DemographicSection'
import ContentSection from './sections/ContentSection'
import GrowthSection from './sections/GrowthSection'

// Cloud Functions APIを直接呼び出す
const callScannerAPI = async (action, data) => {
  const { httpsCallable } = await import('firebase/functions')
  const { getFunctions } = await import('firebase/functions')
  
  const functions = getFunctions(undefined, 'asia-northeast1')
  const scannerAPI = httpsCallable(functions, 'scannerAPI')
  
  try {
    const result = await scannerAPI({ action, data })
    return result.data
  } catch (error) {
    console.error(`Scanner API error (${action}):`, error)
    throw error
  }
}

const AdminDashboard = () => {
  const { tab } = useParams()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [activeTab, setActiveTab] = useState(tab || 'overview')
  const [dateRange, setDateRange] = useState('7days')
  const [data, setData] = useState({
    overview: null,
    userBehavior: null,
    geographic: null,
    demographic: null,
    content: null,
    growth: null,
    timeSeries: null,
    businessImpact: null,
    segmentation: null,
    riskAnalysis: null,
    technical: null
  })

  // 管理者認証チェック
  useEffect(() => {
    const checkAdminAuth = async () => {
      try {
        const result = await callScannerAPI('checkAdminAuth', {})
        if (!result.isAdmin) {
          setError('管理者権限が必要です')
          setLoading(false)
          return
        }
      } catch (error) {
        console.error('Admin auth check error:', error)
        setError('認証エラーが発生しました')
        setLoading(false)
        return
      }
    }
    checkAdminAuth()
  }, [])

  // URLパラメータの変更を監視
  useEffect(() => {
    if (tab && tab !== activeTab) {
      setActiveTab(tab)
    }
  }, [tab])

  // データ取得
  useEffect(() => {
    if (error) return
    fetchDashboardData()
  }, [dateRange, activeTab])

  const fetchDashboardData = async () => {
    setLoading(true)
    try {
      const result = await callScannerAPI('getAdminDashboard', {
        dateRange,
        section: activeTab
      })
      
      setData(prevData => ({
        ...prevData,
        [activeTab]: result.data
      }))
    } catch (error) {
      console.error('Dashboard data fetch error:', error)
      setError('データの取得に失敗しました')
    } finally {
      setLoading(false)
    }
  }

  // エクスポート機能
  const exportData = async (format = 'csv') => {
    try {
      const result = await callScannerAPI('exportAdminData', {
        dateRange,
        section: activeTab,
        format
      })
      
      // ダウンロード処理
      const blob = new Blob([result.data], { type: format === 'csv' ? 'text/csv' : 'application/json' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `admin_dashboard_${activeTab}_${dateRange}_${new Date().toISOString()}.${format}`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
    } catch (error) {
      console.error('Export error:', error)
      alert('エクスポートに失敗しました')
    }
  }

  const tabs = [
    { id: 'overview', label: '概要', icon: '📊' },
    { id: 'userBehavior', label: 'ユーザー行動', icon: '👥' },
    { id: 'geographic', label: '地域分析', icon: '🌍' },
    { id: 'demographic', label: 'デモグラフィック', icon: '📈' },
    { id: 'content', label: 'コンテンツ分析', icon: '📝' },
    { id: 'growth', label: '成長指標', icon: '📊' },
    { id: 'timeSeries', label: '時系列分析', icon: '⏰' },
    { id: 'businessImpact', label: 'ビジネスインパクト', icon: '💼' },
    { id: 'segmentation', label: 'セグメント分析', icon: '🎯' },
    { id: 'riskAnalysis', label: 'リスク分析', icon: '⚠️' },
    { id: 'technical', label: '技術分析', icon: '🔧' }
  ]

  const dateRanges = [
    { value: '1day', label: '今日' },
    { value: '7days', label: '過去7日' },
    { value: '30days', label: '過去30日' },
    { value: '90days', label: '過去90日' },
    { value: '1year', label: '過去1年' }
  ]

  if (error) {
    return (
      <div className="admin-error">
        <h2>エラー</h2>
        <p>{error}</p>
        <Link to="/" className="back-to-home">ホームに戻る</Link>
      </div>
    )
  }

  return (
    <div className="admin-dashboard">
      <div className="admin-header">
        <h1>QR-ious Scanner 管理者ダッシュボード</h1>
        <div className="admin-controls">
          <select 
            value={dateRange} 
            onChange={(e) => setDateRange(e.target.value)}
            className="date-range-selector"
          >
            {dateRanges.map(range => (
              <option key={range.value} value={range.value}>{range.label}</option>
            ))}
          </select>
          <button 
            onClick={() => exportData('csv')} 
            className="export-button"
            disabled={loading}
          >
            CSVエクスポート
          </button>
          <button 
            onClick={() => exportData('json')} 
            className="export-button"
            disabled={loading}
          >
            JSONエクスポート
          </button>
        </div>
      </div>

      <div className="admin-tabs">
        {tabs.map(tab => (
          <button
            key={tab.id}
            className={`admin-tab ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => {
              setActiveTab(tab.id)
              navigate(`/admin/dashboard/${tab.id}`)
            }}
          >
            <span className="tab-icon">{tab.icon}</span>
            <span className="tab-label">{tab.label}</span>
          </button>
        ))}
      </div>

      <div className="admin-content">
        {loading ? (
          <div className="loading-container">
            <div className="loading-spinner"></div>
            <p>データを読み込んでいます...</p>
          </div>
        ) : (
          <>
            {activeTab === 'overview' && <OverviewSection data={data.overview} />}
            {activeTab === 'userBehavior' && <UserBehaviorSection data={data.userBehavior} />}
            {activeTab === 'geographic' && <GeographicSection data={data.geographic} />}
            {activeTab === 'demographic' && <DemographicSection data={data.demographic} />}
            {activeTab === 'content' && <ContentSection data={data.content} />}
            {activeTab === 'growth' && <GrowthSection data={data.growth} />}
            {activeTab === 'timeSeries' && <TimeSeriesSection data={data.timeSeries} />}
            {activeTab === 'businessImpact' && <BusinessImpactSection data={data.businessImpact} />}
            {activeTab === 'segmentation' && <SegmentationSection data={data.segmentation} />}
            {activeTab === 'riskAnalysis' && <RiskAnalysisSection data={data.riskAnalysis} />}
            {activeTab === 'technical' && <TechnicalSection data={data.technical} />}
          </>
        )}
      </div>
    </div>
  )
}

// 概要セクション
const OverviewSection = ({ data }) => {
  if (!data) return null

  return (
    <div className="section-overview">
      <div className="metrics-grid">
        <MetricCard
          title="総スキャン数"
          value={formatNumber(data.totalScans)}
          change={data.scanGrowth}
          icon="📱"
        />
        <MetricCard
          title="アクティブユーザー数"
          value={formatNumber(data.activeUsers)}
          change={data.userGrowth}
          icon="👥"
        />
        <MetricCard
          title="共有率"
          value={formatPercentage(data.shareRate)}
          change={data.shareRateChange}
          icon="🔗"
        />
        <MetricCard
          title="リピート率"
          value={formatPercentage(data.repeatRate)}
          change={data.repeatRateChange}
          icon="🔄"
        />
      </div>

      <div className="chart-container">
        <h3>日次スキャン推移</h3>
        <LineChart data={data.dailyScans} />
      </div>

      <div className="top-lists">
        <div className="top-list">
          <h3>人気URL TOP10</h3>
          <TopUrlList urls={data.topUrls} />
        </div>
        <div className="top-list">
          <h3>アクティブユーザー TOP10</h3>
          <TopUserList users={data.topUsers} />
        </div>
      </div>
    </div>
  )
}

// プレースホルダーセクション
const TimeSeriesSection = ({ data }) => (
  <div className="section-placeholder">
    <h3>時系列分析</h3>
    <p>このセクションは開発中です...</p>
  </div>
)

const BusinessImpactSection = ({ data }) => (
  <div className="section-placeholder">
    <h3>ビジネスインパクト分析</h3>
    <p>このセクションは開発中です...</p>
  </div>
)

const SegmentationSection = ({ data }) => (
  <div className="section-placeholder">
    <h3>セグメント分析</h3>
    <p>このセクションは開発中です...</p>
  </div>
)

const RiskAnalysisSection = ({ data }) => (
  <div className="section-placeholder">
    <h3>リスク分析</h3>
    <p>このセクションは開発中です...</p>
  </div>
)

const TechnicalSection = ({ data }) => (
  <div className="section-placeholder">
    <h3>技術分析</h3>
    <p>このセクションは開発中です...</p>
  </div>
)

// コンポーネント定義
const MetricCard = ({ title, value, change, icon }) => (
  <div className="metric-card">
    <div className="metric-header">
      <span className="metric-icon">{icon}</span>
      <h4>{title}</h4>
    </div>
    <div className="metric-value">{value}</div>
    {change !== undefined && (
      <div className={`metric-change ${change >= 0 ? 'positive' : 'negative'}`}>
        {change >= 0 ? '↑' : '↓'} {Math.abs(change)}%
      </div>
    )}
  </div>
)

// チャートコンポーネント（棒グラフ版）
const LineChart = ({ data }) => {
  if (!data || data.length === 0) {
    return (
      <div className="bar-chart">
        <div className="chart-placeholder">
          データがありません
        </div>
      </div>
    )
  }

  // 最大値を見つける（0の場合は1に設定）
  const maxCount = Math.max(...data.map(d => d.count), 1)
  const chartHeight = 280
  const chartWidth = Math.max(600, data.length * 60) // データ数に応じて幅を調整
  const padding = { top: 20, right: 20, bottom: 60, left: 50 }
  
  const barWidth = (chartWidth - padding.left - padding.right) / data.length * 0.8
  const barGap = (chartWidth - padding.left - padding.right) / data.length * 0.2
  
  // スケール計算
  const xScale = (index) => padding.left + index * (barWidth + barGap) + barGap / 2
  const yScale = (value) => {
    // 値が0の場合は、X軸の位置を返す
    if (value === 0) return chartHeight - padding.bottom
    // 正の値の場合は、適切にスケールする
    const scaledHeight = (value / maxCount) * (chartHeight - padding.top - padding.bottom)
    return chartHeight - padding.bottom - scaledHeight
  }
  
  return (
    <div className="bar-chart">
      <svg width="100%" height={chartHeight} viewBox={`0 0 ${chartWidth} ${chartHeight}`} preserveAspectRatio="xMinYMin meet">
        {/* グリッド線 */}
        {[0, 0.25, 0.5, 0.75, 1].map((ratio, i) => (
          <g key={i}>
            <line
              x1={padding.left}
              x2={chartWidth - padding.right}
              y1={padding.top + ratio * (chartHeight - padding.top - padding.bottom)}
              y2={padding.top + ratio * (chartHeight - padding.top - padding.bottom)}
              stroke="#e0e0e0"
              strokeDasharray="2,2"
            />
            <text
              x={padding.left - 5}
              y={padding.top + ratio * (chartHeight - padding.top - padding.bottom) + 5}
              textAnchor="end"
              fontSize="12"
              fill="#666"
            >
              {Math.round(maxCount * (1 - ratio))}
            </text>
          </g>
        ))}
        
        {/* X軸 */}
        <line
          x1={padding.left}
          x2={chartWidth - padding.right}
          y1={chartHeight - padding.bottom}
          y2={chartHeight - padding.bottom}
          stroke="#333"
        />
        
        {/* Y軸 */}
        <line
          x1={padding.left}
          x2={padding.left}
          y1={padding.top}
          y2={chartHeight - padding.bottom}
          stroke="#333"
        />
        
        {/* データバー */}
        {data.map((point, index) => {
          const barHeight = point.count > 0 ? (point.count / maxCount) * (chartHeight - padding.top - padding.bottom) : 0
          const barY = yScale(point.count)
          return (
            <g key={index}>
              {point.count > 0 && (
                <rect
                  x={xScale(index)}
                  y={barY}
                  width={barWidth}
                  height={barHeight}
                  fill="#ff8c00"
                  rx="4"
                  className="bar"
                />
              )}
              {/* 値表示 */}
              {point.count > 0 && (
                <text
                  x={xScale(index) + barWidth / 2}
                  y={barY - 5}
                  textAnchor="middle"
                  fontSize="12"
                  fill="#333"
                  fontWeight="600"
                >
                  {point.count}
                </text>
              )}
              {/* 日付表示 */}
              <text
                x={xScale(index) + barWidth / 2}
                y={chartHeight - padding.bottom + 20}
                textAnchor="middle"
                fontSize="11"
                fill="#666"
              >
                {new Date(point.date).toLocaleDateString('ja-JP', { month: 'numeric', day: 'numeric' })}
              </text>
            </g>
          )
        })}
      </svg>
    </div>
  )
}

const TopUrlList = ({ urls }) => (
  <ul className="top-url-list">
    {urls?.map((url, index) => (
      <li key={index}>
        <span className="rank">{index + 1}</span>
        <div className="url-info">
          <div className="url-title">{url.title}</div>
          <div className="url-link">{url.url.length > 50 ? url.url.substring(0, 50) + '...' : url.url}</div>
        </div>
        <span className="count">{formatNumber(url.scanCount)}回</span>
      </li>
    ))}
  </ul>
)

const TopUserList = ({ users }) => (
  <ul className="top-user-list">
    {users?.map((user, index) => (
      <li key={index}>
        <span className="rank">{index + 1}</span>
        <span className="user-id">{user.id.substring(0, 8)}...</span>
        <span className="count">{formatNumber(user.scanCount)}回</span>
      </li>
    ))}
  </ul>
)

export default AdminDashboard