import React, { useState, useEffect, useRef, useCallback } from 'react'
import { loadHistory as loadFirebaseHistory, deleteHistory, deleteAllHistory } from '../../services/firebase'
import './History.css'

function History() {
  // URLからパラメータを除去する関数
  const getUrlWithoutParams = (url) => {
    try {
      const urlObj = new URL(url)
      // プロトコル + ホスト名 + パスのみを返す（パラメータを除去）
      return urlObj.protocol + '//' + urlObj.hostname + urlObj.pathname
    } catch (e) {
      // URLとして解析できない場合は、?より前の部分を返す
      const questionIndex = url.indexOf('?')
      return questionIndex > -1 ? url.substring(0, questionIndex) : url
    }
  }
  const [history, setHistory] = useState([])
  const [loading, setLoading] = useState(false)
  const [lastDoc, setLastDoc] = useState(null)
  const [hasMore, setHasMore] = useState(true)
  const observer = useRef()

  const loadHistory = async () => {
    try {
      setLoading(true)
      const result = await loadFirebaseHistory()
      console.log('Initial history loaded:', result)
      setHistory(result.history)
      setLastDoc(result.lastDoc)
      setHasMore(result.hasMore)
    } catch (error) {
      console.error('Failed to load history:', error)
      setHistory([])
    } finally {
      setLoading(false)
    }
  }

  const loadMoreHistory = useCallback(async () => {
    if (loading || !hasMore || !lastDoc) return
    
    console.log('loadMoreHistory called', { loading, hasMore, lastDoc })
    
    try {
      setLoading(true)
      const result = await loadFirebaseHistory(lastDoc)
      console.log('Loaded more history:', result)
      setHistory(prev => [...prev, ...result.history])
      setLastDoc(result.lastDoc)
      setHasMore(result.hasMore)
    } catch (error) {
      console.error('Failed to load more history:', error)
    } finally {
      setLoading(false)
    }
  }, [loading, hasMore, lastDoc])

  const lastHistoryElementRef = useCallback(node => {
    if (loading) return
    if (observer.current) observer.current.disconnect()
    observer.current = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting && hasMore && !loading) {
        console.log('Loading more history...', { hasMore, loading, lastDoc })
        loadMoreHistory()
      }
    })
    if (node) observer.current.observe(node)
  }, [loading, hasMore, lastDoc, loadMoreHistory])

  useEffect(() => {
    loadHistory()
  }, [])

  const clearHistory = async () => {
    if (confirm('履歴をすべて削除しますか？')) {
      try {
        await deleteAllHistory()
        setHistory([])
        // ページネーション状態もリセット
        setLastDoc(null)
        setHasMore(true)
      } catch (error) {
        console.error('Failed to delete all history:', error)
        alert('履歴の削除に失敗しました')
      }
    }
  }

  const removeFromHistory = async (index) => {
    const item = history[index]
    if (!item.id) {
      console.error('History item has no ID')
      return
    }
    
    try {
      await deleteHistory(item.id)
      const newHistory = history.filter((_, i) => i !== index)
      setHistory(newHistory)
    } catch (error) {
      console.error('Failed to delete history item:', error)
      alert('履歴の削除に失敗しました')
    }
  }

  const formatDate = (timestamp) => {
    try {
      // Firebaseのタイムスタンプオブジェクトの場合
      let date
      if (timestamp && timestamp.toDate) {
        date = timestamp.toDate()
      } else if (timestamp && timestamp.seconds) {
        // Firestore Timestampの場合
        date = new Date(timestamp.seconds * 1000)
      } else if (typeof timestamp === 'string') {
        // ISO文字列の場合
        date = new Date(timestamp)
      } else if (timestamp instanceof Date) {
        // すでにDateオブジェクトの場合
        date = timestamp
      } else {
        // その他の場合
        date = new Date(timestamp)
      }
      
      // 無効な日付の場合
      if (!date || isNaN(date.getTime())) {
        return '日時不明'
      }
      
      const now = new Date()
      const diff = now - date
      const days = Math.floor(diff / (1000 * 60 * 60 * 24))
      
      if (days === 0) {
        const hours = Math.floor(diff / (1000 * 60 * 60))
        if (hours === 0) {
          const minutes = Math.floor(diff / (1000 * 60))
          if (minutes < 1) {
            return 'たった今'
          }
          return `${minutes}分前`
        }
        return `${hours}時間前`
      } else if (days === 1) {
        return '昨日'
      } else if (days < 7) {
        return `${days}日前`
      } else {
        return date.toLocaleDateString('ja-JP')
      }
    } catch (error) {
      console.error('Date formatting error:', error)
      return '日時不明'
    }
  }

  return (
    <div className="history-container">
      <div className="history-header">
        <h2>スキャン履歴</h2>
        {history.length > 0 && (
          <button className="clear-history-btn" onClick={clearHistory}>
            すべて削除
          </button>
        )}
      </div>

      {history.length === 0 ? (
        <div className="no-history">
          <p>まだスキャン履歴がありません</p>
          <p className="no-history-hint">QRコードをスキャンすると、ここに履歴が表示されます</p>
        </div>
      ) : (
        <div className="history-list">
          {history.map((item, index) => (
            <div 
              key={index} 
              className="history-item"
              ref={index === history.length - 1 ? lastHistoryElementRef : null}
            >
              <div className="history-content">
                <div className="history-preview">
                  <div className="history-image-wrapper">
                    {item.ogImage ? (
                      item.safety && !item.safety.safe ? (
                        <div className="history-image-container unsafe">
                          <img 
                            src={item.ogImage} 
                            alt={item.title || 'プレビュー'}
                            className="history-image"
                            onError={(e) => {
                              e.target.style.display = 'none'
                              e.target.parentElement.classList.add('no-image')
                            }}
                          />
                          <div className="history-image-placeholder">
                            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                              <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
                              <circle cx="8.5" cy="8.5" r="1.5"></circle>
                              <polyline points="21 15 16 10 5 21"></polyline>
                            </svg>
                          </div>
                        </div>
                      ) : (
                        <a 
                          href={item.content} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="history-image-container"
                        >
                          <img 
                            src={item.ogImage} 
                            alt={item.title || 'プレビュー'}
                            className="history-image"
                            onError={(e) => {
                              e.target.style.display = 'none'
                              e.target.parentElement.classList.add('no-image')
                            }}
                          />
                          <div className="history-image-placeholder">
                            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                              <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
                              <circle cx="8.5" cy="8.5" r="1.5"></circle>
                              <polyline points="21 15 16 10 5 21"></polyline>
                            </svg>
                          </div>
                        </a>
                      )
                    ) : (
                      <div className="history-image-container no-image">
                        <div className="history-image-placeholder">
                          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
                            <circle cx="8.5" cy="8.5" r="1.5"></circle>
                            <polyline points="21 15 16 10 5 21"></polyline>
                          </svg>
                        </div>
                      </div>
                    )}
                    {item.redirected && item.finalUrl && (
                      <span className="redirect-badge-under-image">
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M21 7v6m0 0l-3-3m3 3l3-3M3 11V8a4 4 0 014-4h5"/>
                          <path d="M3 17v-6m0 0l3 3m-3-3l-3 3m18 2v3a4 4 0 01-4 4H9"/>
                        </svg>
                        リダイレクト
                      </span>
                    )}
                  </div>
                  <div className="history-info">
                    {item.safety && !item.safety.safe ? (
                      <div className="history-title unsafe">
                        <span className="danger-icon" title="危険なサイト">⚠️ </span>
                        {item.title || 'タイトルなし'}
                      </div>
                    ) : (
                      <a 
                        href={item.content} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="history-title-link"
                      >
                        <div className="history-title">{item.title || 'タイトルなし'}</div>
                      </a>
                    )}
                    {item.description && (
                      <p className="history-description" title={item.description}>
                        {item.description}
                      </p>
                    )}
                    {item.safety && !item.safety.safe ? (
                      <div className="history-url-wrapper">
                        <div className="history-url unsafe">
                          {item.content || item.text}
                        </div>
                        {item.redirected && item.finalUrl && (
                          <div className="redirect-info-container">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                              <path d="M7 7h10v10"/>
                              <path d="M7 17L17 7"/>
                            </svg>
                            <span className="final-url">{getUrlWithoutParams(item.finalUrl)}</span>
                          </div>
                        )}
                        <span className="unsafe-badge">
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M12 2L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-3z"/>
                            <path d="M12 9v4m0 4h.01"/>
                          </svg>
                          危険なサイト
                        </span>
                      </div>
                    ) : (
                      <div className="history-url-wrapper">
                        <a 
                          href={item.content} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="history-url-link"
                        >
                          <div className="history-url">{item.content || item.text}</div>
                        </a>
                        {item.redirected && item.finalUrl && (
                          <div className="redirect-info-container">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                              <path d="M7 7h10v10"/>
                              <path d="M7 17L17 7"/>
                            </svg>
                            <span className="final-url">{getUrlWithoutParams(item.finalUrl)}</span>
                          </div>
                        )}
                      </div>
                    )}
                    <div className="history-meta">
                      {item.scanCount && item.scanCount > 0 && (
                        <span className="history-scan-count">
                          👁 {item.scanCount}回スキャン
                        </span>
                      )}
                      {item.shareRank && (
                        <span className="history-share-rank">
                          🏆 {item.shareRank}番目にスキャン
                        </span>
                      )}
                    </div>
                    {item.location && (
                      <div className="history-location">
                        📍 {item.location.city || item.location.region || '場所不明'}
                      </div>
                    )}
                  </div>
                </div>
              </div>
              <div className="history-footer">
                <div className="history-date">{formatDate(item.timestamp)}</div>
                <button 
                  className="history-delete-btn"
                  onClick={() => removeFromHistory(index)}
                  aria-label="削除"
                  title="削除"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <polyline points="3 6 5 6 21 6"></polyline>
                    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                    <line x1="10" y1="11" x2="10" y2="17"></line>
                    <line x1="14" y1="11" x2="14" y2="17"></line>
                  </svg>
                </button>
              </div>
            </div>
          ))}
          {loading && (
            <div className="history-loading">
              <div className="loading-spinner"></div>
              <p>読み込み中...</p>
            </div>
          )}
          {!hasMore && history.length > 0 && (
            <div className="history-end">
              <p>すべての履歴を読み込みました</p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default History