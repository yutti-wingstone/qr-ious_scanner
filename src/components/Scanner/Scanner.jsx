import React, { useState, useEffect, useRef } from 'react'
import { Html5Qrcode, Html5QrcodeScannerState, Html5QrcodeScanType } from 'html5-qrcode'
import ScanResult from './ScanResult'
import InstallBanner from '../InstallBanner/InstallBanner'
import { saveToFirebase, getAnonymousUserId, getURLTitle, updateDocumentTitle, getUserLocation, getUserScanHistory, checkIfUrlAlreadyShared } from '../../services/firebase'
import { normalizeURL } from '../../utils/urlNormalizer'

const Scanner = ({ scanResult: propsScanResult, setScanResult: propsSetScanResult }) => {
  const [scanResult, setScanResultLocal] = useState(propsScanResult || null)
  
  // propsのsetterとローカルのsetterを両方呼ぶ
  const setScanResult = (value) => {
    setScanResultLocal(value)
    if (propsSetScanResult) {
      propsSetScanResult(value)
    }
  }
  const [torchEnabled, setTorchEnabled] = useState(false)
  const [showTorchButton, setShowTorchButton] = useState(false)
  const [showInstallBanner, setShowInstallBanner] = useState(false)
  const [scannerError, setScannerError] = useState(null)
  const scannerRef = useRef(null)
  const lastScannedRef = useRef({ content: null, time: 0 })
  const isInitializing = useRef(false)
  const mounted = useRef(true)
  const DUPLICATE_THRESHOLD = 5000 // 5秒

  // propsのscanResultが変更されたらローカルの状態も更新
  useEffect(() => {
    if (propsScanResult !== undefined) {
      setScanResultLocal(propsScanResult)
    }
  }, [propsScanResult])

  useEffect(() => {
    initializeUser()
    initScanner()
    
    // ページ可視性変更イベントのハンドラー
    const handleVisibilityChange = async () => {
      if (!scannerRef.current || !mounted.current) return
      
      try {
        if (document.hidden) {
          // ページが非表示になった時
          const state = scannerRef.current.getState()
          if (state === Html5QrcodeScannerState.SCANNING) {
            console.log('Page hidden, pausing scanner')
            // true を渡してビデオフィードも一時停止
            scannerRef.current.pause(true)
          }
        } else {
          // ページが表示された時
          const state = scannerRef.current.getState()
          if (state === Html5QrcodeScannerState.PAUSED) {
            console.log('Page visible, resuming scanner')
            try {
              // まずresumeを試みる（効率的）
              scannerRef.current.resume()
            } catch (resumeError) {
              // resumeが失敗した場合（iOS Safariでよくある）、スキャナーを再起動
              console.error('Resume failed, restarting scanner:', resumeError)
              try {
                await scannerRef.current.stop()
                scannerRef.current = null
                await initScanner()
              } catch (restartError) {
                console.error('Failed to restart scanner:', restartError)
                handleScannerError(restartError)
              }
            }
          } else if (state !== Html5QrcodeScannerState.SCANNING) {
            // スキャナーが停止している場合は再初期化
            console.log('Scanner not scanning, reinitializing')
            await initScanner()
          }
        }
      } catch (error) {
        console.error('Visibility change handler error:', error)
      }
    }
    
    // iOS Safari用のpageshowイベント（戻るボタン対応）
    const handlePageShow = async (event) => {
      if (event.persisted && !document.hidden) {
        console.log('Page show event (back button), checking scanner state')
        if (scannerRef.current) {
          const state = scannerRef.current.getState()
          if (state !== Html5QrcodeScannerState.SCANNING) {
            await handleVisibilityChange()
          }
        }
      }
    }
    
    document.addEventListener('visibilitychange', handleVisibilityChange)
    window.addEventListener('pageshow', handlePageShow)
    
    return () => {
      isInitializing.current = false
      mounted.current = false
      
      document.removeEventListener('visibilitychange', handleVisibilityChange)
      window.removeEventListener('pageshow', handlePageShow)
      
      // クリーンアップ時は強制的に破棄
      if (scannerRef.current) {
        try {
          const state = scannerRef.current.getState()
          if (state === Html5QrcodeScannerState.SCANNING) {
            scannerRef.current.stop().catch(() => {})
          }
          scannerRef.current.clear().catch(() => {})
        } catch (err) {
          // クリーンアップ時のエラーは無視
        }
        scannerRef.current = null
      }
    }
  }, [])

  const initializeUser = () => {
    // 匿名ユーザーIDを初期化
    getAnonymousUserId()
  }


  const initScanner = async () => {
    // 初期化中またはアンマウント済みの場合は何もしない
    if (isInitializing.current || !mounted.current) {
      return
    }
    
    isInitializing.current = true
    
    try {
      // iOS Safariでのカメラ権限チェック
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        try {
          const stream = await navigator.mediaDevices.getUserMedia({ video: true })
          // 権限が取得できたらストリームを停止
          stream.getTracks().forEach(track => track.stop())
        } catch (permissionError) {
          console.error("Camera permission error:", permissionError)
          handleScannerError(permissionError)
          return
        }
      } else {
      }
      
      // 既存のインスタンスをクリーンアップ
      if (scannerRef.current) {
        await stopScanner()
        scannerRef.current = null
        // 少し待機してから新しいインスタンスを作成
        await new Promise(resolve => setTimeout(resolve, 100))
      }

      const qrboxSize = Math.min(250, window.innerWidth - 80)
      const config = {
        fps: 10,
        qrbox: { width: qrboxSize, height: qrboxSize },
        videoConstraints: {
          facingMode: "environment",
          advanced: [{
            focusMode: "continuous"
          }]
        }
      }

      scannerRef.current = new Html5Qrcode("reader")
      
      try {
        await scannerRef.current.start(
          config.videoConstraints,
          config,
          onScanSuccess,
          onScanError
        )
        checkTorchSupport()
      } catch (err) {
        console.error("Failed to start scanner:", err)
        console.error("Error details:", {
          name: err.name,
          message: err.message,
          stack: err.stack
        })
        // フロントカメラで再試行
        try {
          const frontConfig = {
            ...config,
            videoConstraints: {
              facingMode: "user",
              advanced: [{
                focusMode: "continuous"
              }]
            }
          }
          await scannerRef.current.start(
            frontConfig.videoConstraints,
            frontConfig,
            onScanSuccess,
            onScanError
          )
          checkTorchSupport()
        } catch (err2) {
          console.error("Failed to start with front camera:", err2)
          console.error("Front camera error details:", {
            name: err2.name,
            message: err2.message,
            stack: err2.stack
          })
          handleScannerError(err2)
        }
      }
    } catch (err) {
      console.error("Scanner initialization failed:", err)
      handleScannerError(err)
    } finally {
      isInitializing.current = false
    }
  }

  const stopScanner = async () => {
    if (!scannerRef.current) return
    
    try {
      const state = scannerRef.current.getState()
      
      // 既に停止処理中の場合はスキップ
      if (state === Html5QrcodeScannerState.PAUSED || 
          state === Html5QrcodeScannerState.UNKNOWN) {
        return
      }
      
      if (state === Html5QrcodeScannerState.SCANNING) {
        try {
          await scannerRef.current.stop()
        } catch (err) {
          if (!err.message?.includes('transition')) {
            console.error("Error stopping scanner:", err)
          }
        }
      }
      
      // clearは別途実行（stopの成否に関わらず）
      try {
        await scannerRef.current.clear()
      } catch (err) {
        // スキャナーが既に破棄されている場合は無視
        if (!err.message?.includes('Cannot read properties of null')) {
          console.error("Error clearing scanner:", err)
        }
      }
    } catch (err) {
      console.error("Error in stopScanner:", err)
    }
  }

  const onScanSuccess = async (decodedText, decodedResult) => {
    const currentTime = Date.now()
    
    // 重複チェック
    if (lastScannedRef.current.content === decodedText && 
        (currentTime - lastScannedRef.current.time) < DUPLICATE_THRESHOLD) {
      // 重複でも、インストールバナーは表示（テスト用：全スキャンで表示）
      console.log('Duplicate scan, but showing banner for test:', decodedText)
      setShowInstallBanner(true)
      return
    }

    lastScannedRef.current = { content: decodedText, time: currentTime }

    // バイブレーション（ユーザー操作後のみ動作）
    try {
      if (navigator.vibrate) {
        navigator.vibrate(200)
      }
    } catch (err) {
      // バイブレーションが許可されていない場合は無視
    }

    // URLかどうかを判定
    const isUrl = decodedText.startsWith('http://') || decodedText.startsWith('https://')
    
    // 即座に結果を表示（URLの場合はローディング状態で開始）
    setScanResult({
      content: decodedText,
      format: decodedResult.result.format.formatName,
      loading: isUrl, // URLの場合はtrue、それ以外はfalse
      scanHistory: null // 初期値
    })

    // インストールバナーを表示（テスト用：全スキャンで表示）
    console.log('Scanned text:', decodedText)
    console.log('Setting install banner to true for any scan (test mode)')
    setShowInstallBanner(true)

    // ローカルストレージに履歴を即座に保存（UI更新用）
    const saveToLocalHistory = async () => {
      // スキャン時に新しい位置情報を取得
      let location = null
      
      // 位置情報の権限状態を確認
      if (navigator.permissions) {
        try {
          const permissionStatus = await navigator.permissions.query({ name: 'geolocation' })
          console.log('Scanner - Geolocation permission status:', permissionStatus.state)
          
          if (permissionStatus.state === 'granted') {
            // 権限がある場合は現在の位置情報を取得
            const position = await new Promise((resolve, reject) => {
              navigator.geolocation.getCurrentPosition(
                async (pos) => {
                  // 逆ジオコーディングで都市名を取得
                  try {
                    const response = await fetch(
                      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${pos.coords.latitude}&lon=${pos.coords.longitude}&accept-language=ja`
                    )
                    const data = await response.json()
                    
                    location = {
                      city: data.address?.city || data.address?.town || data.address?.village || '不明',
                      region: data.address?.state || data.address?.province || '不明',
                      latitude: pos.coords.latitude,
                      longitude: pos.coords.longitude,
                      method: 'geolocation',
                      isApproximate: false
                    }
                    console.log('Scanner - Fresh location obtained:', location)
                    resolve(location)
                  } catch (error) {
                    console.error('Geocoding error:', error)
                    location = {
                      latitude: pos.coords.latitude,
                      longitude: pos.coords.longitude,
                      method: 'geolocation',
                      isApproximate: false
                    }
                    resolve(location)
                  }
                },
                (error) => {
                  console.error('Geolocation error:', error)
                  reject(error)
                },
                {
                  enableHighAccuracy: true,
                  timeout: 10000,
                  maximumAge: 0 // 常に新しい位置情報を取得
                }
              )
            })
          }
        } catch (error) {
          console.error('Permission check error:', error)
        }
      }
      
      console.log('Scanner - Final location data:', location)
      
      const historyItem = {
        content: decodedText,
        text: decodedText, // 互換性のため
        format: decodedResult.result.format.formatName,
        timestamp: new Date().toISOString(),
        title: null,
        ogImage: null,
        shareRank: null
      }
      
      // locationがnullでない場合のみ追加
      if (location) {
        historyItem.location = location
      }
      
      const existingHistory = JSON.parse(localStorage.getItem('qrHistory') || '[]')
      existingHistory.unshift(historyItem)
      // 最大20件に制限
      if (existingHistory.length > 20) {
        existingHistory.pop()
      }
      localStorage.setItem('qrHistory', JSON.stringify(existingHistory))
      
      // 取得した位置情報を返す
      return location
    }
    
    const location = await saveToLocalHistory()
    
    // URLの場合はタイトルを非同期で取得
    if (decodedText.startsWith('http://') || decodedText.startsWith('https://')) {
      // 既にloading: trueで開始しているため、ここでの設定は不要
      
      // 正規化されたURLで過去のスキャン履歴を取得
      const normalizedContent = normalizeURL(decodedText)
      const alreadySharedPromise = checkIfUrlAlreadyShared(normalizedContent)
      
      // 先に保存してドキュメントIDを取得（位置情報も渡す）
      const docPromise = saveToFirebase(decodedText, decodedResult.result.format.formatName, false, null, null, null, location)
      
      // まずタイトルとリダイレクト情報を取得
      Promise.all([docPromise, getURLTitle(decodedText), alreadySharedPromise])
        .then(async ([scanResult, info, isAlreadyShared]) => {
          console.log('Scanner - URL info result:', info)
          console.log('Scanner - isAlreadyShared:', isAlreadyShared)
          console.log('Scanner - scanResult:', scanResult)
          // リダイレクトされた場合はfinalUrl、そうでない場合は元のURLで履歴を検索
          const urlForHistory = info.finalUrl || normalizedContent
          const scanHistory = await getUserScanHistory(urlForHistory)
          // 重複スキャンの場合でも処理を続ける
          const isDuplicate = scanResult === null
          // saveToFirebaseの戻り値からshareRankとscanCountを取得
          const shareRank = scanResult?.shareRank || null
          const scanCount = scanResult?.scanCount || null
          
          // saveToFirebaseがエラーでもOGP情報は表示する
          console.log('Setting scan result with OGP info even if save failed')
          
          setScanResult(prev => ({ 
            ...prev, 
            title: info.title, 
            ogImage: info.ogImage, 
            description: info.description, // 説明文を追加
            loading: false,
            docId: scanResult?.id || null,
            scanHistory: scanHistory,
            isAlreadyShared: isAlreadyShared,
            shareRank: shareRank,
            scanCount: scanCount, // 個人のスキャン回数を追加
            safety: info.safety, // 安全性情報を追加
            finalUrl: info.finalUrl,
            originalUrl: info.originalUrl,
            redirected: info.redirected,
            isDuplicate: isDuplicate // 重複スキャンフラグを追加
          }))
          // タイトル、説明文、安全性情報取得後にFirestoreを更新
          if (scanResult?.id && (info.title || info.ogImage || info.description || info.safety || info.redirected)) {
            const redirectInfo = info.redirected ? {
              finalUrl: info.finalUrl,
              redirected: info.redirected
            } : null
            updateDocumentTitle(scanResult.id, info.title, info.ogImage, info.safety, redirectInfo, info.description)
          }
          
          // ローカルストレージの履歴も更新
          const history = JSON.parse(localStorage.getItem('qrHistory') || '[]')
          if (history.length > 0) {
            history[0].title = info.title
            history[0].ogImage = info.ogImage
            history[0].description = info.description
            localStorage.setItem('qrHistory', JSON.stringify(history))
          }
        })
        .catch(error => {
          console.error('Failed to get URL info:', error)
          setScanResult(prev => ({ ...prev, loading: false }))
        })
    } else {
      // URL以外はそのまま保存
      saveToFirebase(decodedText, decodedResult.result.format.formatName, false, null, null, null, location)
    }
  }

  const onScanError = (errorMessage) => {
    // エラーは無視（連続スキャン中は頻繁に発生）
  }

  const checkTorchSupport = async () => {
    try {
      if (scannerRef.current && scannerRef.current.getState() === Html5QrcodeScannerState.SCANNING) {
        const videoElement = document.querySelector('#reader video')
        if (videoElement && videoElement.srcObject) {
          const stream = videoElement.srcObject
          const videoTrack = stream.getVideoTracks()[0]
          
          if (videoTrack) {
            const capabilities = videoTrack.getCapabilities()
            if (capabilities && capabilities.torch) {
              setShowTorchButton(true)
            }
          }
        }
      }
    } catch (err) {
      console.log("Torch not supported:", err)
    }
  }

  const toggleTorch = async () => {
    if (scannerRef.current) {
      try {
        const newTorchState = !torchEnabled
        await scannerRef.current.applyVideoConstraints({
          advanced: [{ torch: newTorchState }]
        })
        setTorchEnabled(newTorchState)
      } catch (err) {
        console.error("Failed to toggle torch:", err)
      }
    }
  }

  const handleScannerError = (err) => {
    let errorMessage = "カメラの起動に失敗しました。"
    const errorDetail = err.message || err.toString()
    
    console.error("Scanner error handled:", errorDetail)
    
    if (errorDetail.includes("NotAllowed") || errorDetail.includes("Permission")) {
      errorMessage = "カメラへのアクセスが拒否されました。\n\niOSの場合:\n1. 設定アプリを開く\n2. Safari → カメラ → 許可\n3. このページを再読み込み"
    } else if (errorDetail.includes("NotFound") || errorDetail.includes("No cameras")) {
      errorMessage = "カメラが見つかりません。デバイスにカメラが接続されているか確認してください。"
    } else if (errorDetail.includes("NotReadable") || errorDetail.includes("in use")) {
      errorMessage = "カメラが他のアプリケーションで使用されています。"
    } else if (errorDetail.includes("OverconstrainedError")) {
      errorMessage = "カメラの設定に問題があります。ページを再読み込みしてください。"
    } else if (errorDetail.includes("TypeError") || errorDetail.includes("undefined")) {
      errorMessage = "カメラの初期化エラー。ブラウザがカメラAPIに対応していない可能性があります。"
    }

    setScanResult({ error: errorMessage })
    setScannerError(errorMessage)
  }

  return (
    <>
      <div className="scanner-section">
        <div id="reader"></div>
        <div className="scanner-controls">
          {showTorchButton && (
            <button 
              className={`torch-button ${torchEnabled ? 'active' : ''}`}
              onClick={toggleTorch}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"></path>
              </svg>
            </button>
          )}
        </div>
      </div>
      
      <ScanResult 
        result={scanResult} 
        onClose={() => {
          setScanResult(null)
          // カメラを再起動
          initScanner()
        }}
      />
      
      <InstallBanner 
        show={showInstallBanner} 
        onDismiss={() => setShowInstallBanner(false)} 
      />
    </>
  )
}

export default Scanner