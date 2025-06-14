import React, { useState, useEffect } from 'react'
import { getUrlStatistics } from '../../services/firebase'
import './Modals.css'

function UrlStatisticsModal({ url, title, onClose }) {
  const [statistics, setStatistics] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    loadStatistics()
  }, [url])

  const loadStatistics = async () => {
    if (!url) return
    
    setLoading(true)
    setError(null)
    
    try {
      console.log('Loading statistics for URL:', url)
      const stats = await getUrlStatistics(url)
      console.log('Statistics received:', stats)
      setStatistics(stats)
    } catch (err) {
      console.error('Failed to load statistics:', err)
      setError('統計情報機能は現在準備中です')
    } finally {
      setLoading(false)
    }
  }

  const renderAttributeBreakdown = (breakdown) => {
    if (!breakdown || Object.keys(breakdown).length === 0) {
      return <div className="stats-no-data">データがありません</div>
    }

    return (
      <div className="stats-breakdown">
        {Object.entries(breakdown).map(([key, value]) => (
          <div key={key} className="stats-breakdown-item">
            <span className="stats-breakdown-label">{key}</span>
            <span className="stats-breakdown-value">{value}人</span>
            <span className="stats-breakdown-percent">
              ({Math.round((value / statistics.totalScans) * 100)}%)
            </span>
          </div>
        ))}
      </div>
    )
  }

  const renderLocationBreakdown = (locations) => {
    if (!locations || locations.length === 0) {
      return <div className="stats-no-data">データがありません</div>
    }

    return (
      <div className="stats-breakdown">
        {locations.slice(0, 10).map((location, index) => (
          <div key={index} className="stats-breakdown-item">
            <span className="stats-breakdown-label">
              {location.city || location.region || '不明'}
            </span>
            <span className="stats-breakdown-value">{location.count}人</span>
            <span className="stats-breakdown-percent">
              ({Math.round((location.count / statistics.totalScans) * 100)}%)
            </span>
          </div>
        ))}
        {locations.length > 10 && (
          <div className="stats-more">他{locations.length - 10}地域</div>
        )}
      </div>
    )
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content url-statistics-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>スキャン統計</h2>
          <button className="modal-close" onClick={onClose}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>
        
        <div className="modal-body">
          {loading ? (
            <div className="modal-loading">
              <div className="loading-spinner"></div>
              <p>統計情報を読み込み中...</p>
            </div>
          ) : error ? (
            <div className="modal-error">
              <p>{error}</p>
            </div>
          ) : statistics ? (
            <>
              <div className="stats-url-info">
                <h3>{title || 'タイトルなし'}</h3>
                <p className="stats-url">{url}</p>
              </div>

              <div className="stats-summary">
                <div className="stats-summary-item">
                  <div className="stats-summary-value">{statistics.totalScans || 0}</div>
                  <div className="stats-summary-label">総スキャン数</div>
                </div>
                <div className="stats-summary-item">
                  <div className="stats-summary-value">{statistics.uniqueUsers || 0}</div>
                  <div className="stats-summary-label">ユニークユーザー</div>
                </div>
                <div className="stats-summary-item">
                  <div className="stats-summary-value">
                    {statistics.uniqueUsers > 0 
                      ? (statistics.totalScans / statistics.uniqueUsers).toFixed(1)
                      : '0'}
                  </div>
                  <div className="stats-summary-label">平均リピート回数</div>
                </div>
              </div>

              <div className="stats-section">
                <h4>性別内訳</h4>
                {renderAttributeBreakdown(statistics.genderBreakdown)}
              </div>

              <div className="stats-section">
                <h4>年代別内訳</h4>
                {renderAttributeBreakdown(statistics.ageGroupBreakdown)}
              </div>

              <div className="stats-section">
                <h4>エリア別内訳（上位10地域）</h4>
                {renderLocationBreakdown(statistics.locationBreakdown)}
              </div>

              {statistics.firstScan && (
                <div className="stats-footer">
                  <p>初回スキャン: {new Date(statistics.firstScan).toLocaleDateString('ja-JP')}</p>
                  <p>最終スキャン: {new Date(statistics.lastScan).toLocaleDateString('ja-JP')}</p>
                </div>
              )}
            </>
          ) : (
            <div className="modal-error">
              <p>統計情報が見つかりませんでした</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default UrlStatisticsModal