import React, { useState, useEffect, forwardRef, useImperativeHandle } from 'react'
import { createPortal } from 'react-dom'
import { publishToSharedScans } from '../../services/firebase'

const ShareButton = forwardRef(({ scanData, onPublished, variant = 'default' }, ref) => {
  const [isPublishing, setIsPublishing] = useState(false)
  const [publishResult, setPublishResult] = useState(
    scanData?.isPublic ? { success: true, shareRank: scanData.shareRank } : null
  )
  const [showModal, setShowModal] = useState(false)
  
  // 既に誰かが共有しているかチェック
  const isAlreadySharedByOthers = scanData?.isAlreadyShared && !scanData?.isPublic
  
  // 危険なサイトかチェック
  const isUnsafe = scanData?.safety && !scanData.safety.safe
  
  // scanDataが変わったときに状態を更新
  useEffect(() => {
    if (scanData?.isPublic) {
      setPublishResult({ success: true, shareRank: scanData.shareRank })
    } else {
      setPublishResult(null)
    }
  }, [scanData?.isPublic, scanData?.shareRank])

  // refを通じてclickメソッドを公開
  useImperativeHandle(ref, () => ({
    click: () => handlePublish()
  }))

  const handlePublish = async () => {
    if (isPublishing || publishResult || isAlreadySharedByOthers || isUnsafe) return
    
    setIsPublishing(true)
    
    try {
      const result = await publishToSharedScans(scanData.docId)
      
      if (result.success) {
        setPublishResult(result)
        // モーダルは表示しない
        // setShowModal(true)
        
        if (onPublished) {
          onPublished(result)
        }
      }
    } catch (error) {
      console.error('Publish failed:', error)
    } finally {
      setIsPublishing(false)
    }
  }

  const getButtonContent = () => {
    if (isUnsafe) {
      return (
        <>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path d="M12 2L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-3z"/>
            <path d="M12 9v4m0 4h.01"/>
          </svg>
          <span className="share-text">⚠️ 危険なサイト</span>
        </>
      )
    }
    
    if (isPublishing) {
      return (
        <>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>
          </svg>
          <span className="share-text">記録中...</span>
        </>
      )
    }
    
    if (publishResult) {
      return (
        <>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path d="M20 6L9 17l-5-5"/>
          </svg>
          <span className="share-text">共有済み</span>
        </>
      )
    }
    
    if (isAlreadySharedByOthers) {
      return (
        <>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path d="M12 9v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
          </svg>
          <span className="share-text">既に共有済み</span>
        </>
      )
    }
    
    return (
      <>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
          <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>
        </svg>
        <span className="share-text">共有スキャンに登録</span>
      </>
    )
  }

  return (
    <>
      <button 
        className={`share-button enhanced ${variant} ${isPublishing ? 'publishing' : ''} ${publishResult ? 'published' : ''} ${isAlreadySharedByOthers ? 'already-shared' : ''} ${isUnsafe ? 'unsafe' : ''}`}
        onClick={handlePublish}
        disabled={isPublishing || publishResult || isAlreadySharedByOthers || isUnsafe}
        title={isUnsafe ? '危険なサイトは共有できません' : isAlreadySharedByOthers ? '既に他の人が共有済みです' : '共有スキャンに登録'}
      >
        {getButtonContent()}
      </button>
      
      {/* 共有モーダルは表示しない */}
    </>
  )
})

export default ShareButton