import React, { useState, useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import ShareButton from '../ShareButton/ShareButton'
import { checkMilestone, formatMilestoneMessage } from '../../config/milestones'
import { logToFirestore } from '../../services/firebase'

const ScanResult = ({ result, onClose }) => {
  const [showMilestoneModal, setShowMilestoneModal] = useState(false)
  const [milestoneInfo, setMilestoneInfo] = useState(null)
  const [showSafetyWarning, setShowSafetyWarning] = useState(false)
  const [bypassWarning, setBypassWarning] = useState(false)
  const shareButtonRef = useRef(null)
  const [doNotShare, setDoNotShare] = useState(false)
  
  // キリ番チェック
  useEffect(() => {
    if (result && result.shareRank) {
      const milestone = checkMilestone(result.shareRank)
      if (milestone) {
        setMilestoneInfo(formatMilestoneMessage(milestone))
        setShowMilestoneModal(true)
      }
    }
  }, [result?.shareRank])
  
  // 安全性チェック
  useEffect(() => {
    console.log('Safety check:', { result, safety: result?.safety, bypassWarning })
    
    // デバッグログをFirestoreに記録
    if (result && result.safety) {
      logToFirestore('safety_check', {
        url: result.content,
        safety: result.safety,
        bypassWarning,
        showWarning: !result.safety.safe && !bypassWarning
      })
    }
    
    if (result && result.safety && !result.safety.safe && !bypassWarning) {
      console.log('Showing safety warning for unsafe site')
      setShowSafetyWarning(true)
    }
  }, [result?.safety, bypassWarning])
  
  // 前回スキャン時刻をフォーマット
  const formatLastScanTime = (timestamp) => {
    if (!timestamp) return ''
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp)
    const now = new Date()
    const diff = now - date
    
    const minutes = Math.floor(diff / (1000 * 60))
    const hours = Math.floor(diff / (1000 * 60 * 60))
    const days = Math.floor(diff / (1000 * 60 * 60 * 24))
    
    if (days > 0) {
      return `${days}日前`
    } else if (hours > 0) {
      return `${hours}時間前`
    } else if (minutes > 0) {
      return `${minutes}分前`
    } else {
      return 'たった今'
    }
  }
  
  if (!result) {
    return (
      <div className="result-section">
        <div className="result-content">
          <p className="placeholder">QRコードをカメラに向けてください</p>
        </div>
      </div>
    )
  }

  if (result.error) {
    return (
      <div className="result-section">
        <div className="result-content">
          <div className="error-message">
            <p>{result.error}</p>
            <button onClick={() => window.location.reload()} className="retry-button">
              再読み込み
            </button>
          </div>
        </div>
      </div>
    )
  }

  const isURL = (str) => {
    try {
      new URL(str)
      return true
    } catch {
      if (str.match(/^(www\.)?[a-zA-Z0-9-]+\.[a-zA-Z]{2,}/)) {
        return true
      }
      return false
    }
  }

  const content = result.content
  const isUrlContent = isURL(content)
  
  let url = content
  let displayUrl = content
  
  if (isUrlContent) {
    // プロトコルがない場合はhttpを追加
    if (!url.match(/^https?:\/\//)) {
      url = 'http://' + url
    }
    
    // URLを短縮表示
    try {
      const urlObj = new URL(url)
      if (content.length > 50) {
        displayUrl = urlObj.hostname + 
          (urlObj.pathname.length > 20 ? 
            urlObj.pathname.substring(0, 20) + '...' : 
            urlObj.pathname)
      }
    } catch (e) {
      if (content.length > 50) {
        displayUrl = content.substring(0, 47) + '...'
      }
    }
  }

  return (
    <>
      <div className="result-section">
        {onClose && (
          <button 
            className="result-close-button"
            onClick={onClose}
            aria-label="閉じる"
          >
            ×
          </button>
        )}
        <div className="result-content">
        {result.loading && isUrlContent ? (
          <div className="scan-result-wrapper loading">
            <div className="url-preview-container">
              <div className="url-image-wrapper">
                <div className="url-image-container loading-skeleton">
                  <div className="skeleton-shimmer"></div>
                </div>
              </div>
              <div className="url-info">
                <div className="url-title loading-skeleton">
                  <div className="skeleton-shimmer"></div>
                </div>
                <div className="url-description loading-skeleton">
                  <div className="skeleton-shimmer"></div>
                </div>
                <a 
                  href={url} 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="url-link"
                  title={content}
                >
                  {displayUrl}
                </a>
              </div>
            </div>
            <div className="loading-indicator">
              <div className="loading-spinner-small"></div>
              <span>情報を取得中...</span>
            </div>
          </div>
        ) : result.loading ? (
          <div className="loading-container">
            <div className="loading-spinner"></div>
            <p>読み込み中...</p>
          </div>
        ) : (
          <div className={`scan-result-wrapper ${result.redirected ? 'has-redirect' : ''}`}>
            {isUrlContent ? (
              <>
                <div className="url-preview-container">
                  <div className="url-image-wrapper">
                    {result.ogImage ? (
                      <div className="url-image-container">
                        <img 
                          src={result.ogImage} 
                          alt={result.title || 'プレビュー'}
                          className="url-preview-image"
                          onError={(e) => {
                            e.target.style.display = 'none'
                            e.target.parentElement.classList.add('no-image')
                          }}
                        />
                        <div className="url-image-placeholder">
                          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
                            <circle cx="8.5" cy="8.5" r="1.5"></circle>
                            <polyline points="21 15 16 10 5 21"></polyline>
                          </svg>
                        </div>
                      </div>
                    ) : (
                      <div className="url-image-container no-image">
                        <div className="url-image-placeholder">
                          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
                            <circle cx="8.5" cy="8.5" r="1.5"></circle>
                            <polyline points="21 15 16 10 5 21"></polyline>
                          </svg>
                        </div>
                      </div>
                    )}
                    {result.shareRank && (
                      <div className="share-rank-badge">
                        <span className="share-rank-number">{result.shareRank}</span>
                        <span className="share-rank-label">番目</span>
                      </div>
                    )}
                  </div>
                  <div className="url-info">
                    <a 
                      href={url} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      onClick={async (e) => {
                        // 危険なサイトの場合、警告を表示
                        if (result.safety && !result.safety.safe && !bypassWarning) {
                          e.preventDefault()
                          setShowSafetyWarning(true)
                          
                          // クリック時のログ
                          await logToFirestore('unsafe_url_clicked', {
                            url: result.content,
                            safety: result.safety
                          })
                        } else {
                          // デバッグログを追加
                          console.log('Share conditions check:', {
                            hasShareButton: !!shareButtonRef.current,
                            isDuplicate: result.isDuplicate,
                            isAlreadyShared: result.isAlreadyShared,
                            doNotShare: doNotShare,
                            willShare: shareButtonRef.current && !result.isDuplicate && !result.isAlreadyShared && !doNotShare
                          })
                          
                          // 安全なサイトの場合、かつ「公開しない」がチェックされていない場合、自動的に共有を実行
                          if (shareButtonRef.current && !result.isDuplicate && !result.isAlreadyShared && !doNotShare) {
                            setTimeout(() => {
                              shareButtonRef.current?.click()
                            }, 100)
                          }
                        }
                      }}
                      style={{ textDecoration: 'none', color: 'inherit' }}
                    >
                      <h3 className="url-title url-title-truncate">
                        {result.safety && !result.safety.safe && (
                          <span className="danger-icon" title="危険なサイト">⚠️ </span>
                        )}
                        {result.title || 'タイトルなし'}
                      </h3>
                    </a>
                    {result.description && (
                      <p className="url-description" title={result.description}>
                        {result.description}
                      </p>
                    )}
                    <a 
                      href={url} 
                      target="_blank" 
                      rel="noopener noreferrer" 
                      className="url-link" 
                      title={content}
                      onClick={async (e) => {
                        // 危険なサイトの場合、警告を表示
                        if (result.safety && !result.safety.safe && !bypassWarning) {
                          e.preventDefault()
                          setShowSafetyWarning(true)
                          
                          // クリック時のログ
                          await logToFirestore('unsafe_url_clicked', {
                            url: result.content,
                            safety: result.safety
                          })
                        } else {
                          // 安全なサイトの場合、かつ「公開しない」がチェックされていない場合、自動的に共有を実行
                          if (shareButtonRef.current && !result.isDuplicate && !result.isAlreadyShared && !doNotShare) {
                            setTimeout(() => {
                              shareButtonRef.current?.click()
                            }, 100)
                          }
                        }
                      }}
                    >
                      {displayUrl}
                    </a>
                    {result.redirected && result.finalUrl && (
                      <div className="redirect-info">
                        <span className="redirect-arrow">→</span>
                        <span className="redirect-url" title={result.finalUrl}>
                          {(() => {
                            try {
                              const finalUrlObj = new URL(result.finalUrl)
                              return finalUrlObj.hostname + 
                                (finalUrlObj.pathname.length > 20 ? 
                                  finalUrlObj.pathname.substring(0, 20) + '...' : 
                                  finalUrlObj.pathname)
                            } catch (e) {
                              return result.finalUrl.length > 40 ? 
                                result.finalUrl.substring(0, 37) + '...' : 
                                result.finalUrl
                            }
                          })()}
                        </span>
                      </div>
                    )}
                    {result.isDuplicate && (
                      <div className="duplicate-scan-info">
                        <span className="duplicate-badge">1分以内の再スキャン</span>
                      </div>
                    )}
                    {(result.scanCount || (result.scanHistory && result.scanHistory.lastScan)) && (
                      <div className="scan-history-inline">
                        {result.scanCount && (
                          <span className="user-scan-count">{result.scanCount}回目</span>
                        )}
                        {result.scanHistory && result.scanHistory.lastScan && (
                          <span className="last-scan-time">• 前回: {formatLastScanTime(result.scanHistory.lastScan.timestamp)}</span>
                        )}
                      </div>
                    )}
                  </div>
                </div>
                <div className="share-control-container">
                  {!result.isDuplicate && !result.isAlreadyShared && (
                    <label className="do-not-share-checkbox">
                      <input 
                        type="checkbox"
                        checked={doNotShare}
                        onChange={(e) => setDoNotShare(e.target.checked)}
                      />
                      <span>このスキャンを公開しない</span>
                    </label>
                  )}
                  <div style={{ display: 'none' }}>
                    <ShareButton 
                      ref={shareButtonRef}
                      scanData={result} 
                      onPublished={() => {
                        // 共有完了後の自動クローズは削除
                        // ユーザーが手動で閉じるまで待つ
                      }}
                    />
                  </div>
                </div>
              </>
            ) : (
              <span className="content-text">{content}</span>
            )}
          </div>
        )}
      </div>
    </div>
    
    {/* キリ番達成モーダル */}
    {showMilestoneModal && milestoneInfo && createPortal(
      <div className="milestone-modal" onClick={() => setShowMilestoneModal(false)}>
        <div className="milestone-modal-content" onClick={e => e.stopPropagation()}>
          <div className="milestone-emoji">{milestoneInfo.emoji}</div>
          <h2 className="milestone-title">{milestoneInfo.title}</h2>
          <div className="milestone-number">{milestoneInfo.label}</div>
          <p className="milestone-message" dangerouslySetInnerHTML={{ __html: milestoneInfo.message.replace(/\n/g, '<br />') }} />
          <button className="milestone-close-btn" onClick={() => setShowMilestoneModal(false)}>
            閉じる
          </button>
        </div>
      </div>,
      document.body
    )}
    
    {/* 危険なサイトの警告モーダル */}
    {showSafetyWarning && result.safety && !result.safety.safe && createPortal(
      <div className="safety-warning-modal" onClick={() => setShowSafetyWarning(false)}>
        <div className="safety-warning-content" onClick={e => e.stopPropagation()}>
          <div className="warning-icon">
            <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="#ff4444" strokeWidth="2">
              <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path>
              <line x1="12" y1="9" x2="12" y2="13"></line>
              <line x1="12" y1="17" x2="12.01" y2="17"></line>
            </svg>
          </div>
          <h2 className="warning-title">⚠️ 警告：危険なサイトの可能性</h2>
          <p className="warning-message">
            {result.safety.message || '安全でない可能性のあるサイトです。'}
          </p>
          
          {result.safety.threats && result.safety.threats.length > 0 && (
            <div className="threat-details">
              <p className="threat-label">検出された脅威:</p>
              <ul className="threat-list">
                {result.safety.threats.map((threat, index) => (
                  <li key={index}>
                    {threat.type === 'MALWARE' && '🦠 マルウェア'}
                    {threat.type === 'SOCIAL_ENGINEERING' && '🎣 フィッシング'}
                    {threat.type === 'UNWANTED_SOFTWARE' && '⚠️ 望ましくないソフトウェア'}
                    {threat.type === 'POTENTIALLY_HARMFUL_APPLICATION' && '☠️ 有害なアプリケーション'}
                  </li>
                ))}
              </ul>
            </div>
          )}
          
          <div className="warning-actions">
            <button 
              className="warning-cancel-btn" 
              onClick={() => setShowSafetyWarning(false)}
            >
              戻る
            </button>
            <button 
              className="warning-proceed-btn" 
              onClick={() => {
                setBypassWarning(true)
                setShowSafetyWarning(false)
                window.open(url, '_blank', 'noopener,noreferrer')
              }}
            >
              それでもアクセスする
            </button>
          </div>
          
          <p className="warning-note">
            Google Safe Browsing により危険と判定されました
          </p>
        </div>
      </div>,
      document.body
    )}
    </>
  )
}

export default ScanResult