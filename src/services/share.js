export const shareURL = async (url, shareRank) => {
  const shareTitle = 'QR-ious Scanner'
  let shareText = `${url}\n\n`
  
  if (shareRank) {
    shareText += `🏆 私は${shareRank}番目の発見者でした！\n`
  }
  shareText += '⚡ あなたも今すぐ発見をシェアしよう！'

  // Web Share APIが使用可能な場合
  if (navigator.share) {
    try {
      await navigator.share({
        title: shareTitle,
        text: shareText,
        url: window.location.origin
      })
      return { success: true, method: 'native' }
    } catch (error) {
      if (error.name === 'AbortError') {
        // ユーザーがキャンセルした場合
        return { success: false, cancelled: true }
      }
      console.error('Share failed:', error)
    }
  }

  // フォールバック: クリップボードにコピー
  try {
    await navigator.clipboard.writeText(shareText)
    return { success: true, method: 'clipboard' }
  } catch (error) {
    console.error('Clipboard copy failed:', error)
    return { success: false, error: error.message }
  }
}