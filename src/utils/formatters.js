// 数値フォーマット関数
export const formatNumber = (num) => {
  if (num === null || num === undefined) return '0'
  
  if (num >= 1000000) {
    return `${(num / 1000000).toFixed(1)}M`
  } else if (num >= 1000) {
    return `${(num / 1000).toFixed(1)}K`
  }
  
  return num.toLocaleString('ja-JP')
}

// パーセンテージフォーマット関数
export const formatPercentage = (value) => {
  if (value === null || value === undefined) return '0%'
  
  // value が 0-1 の範囲の場合は100倍する
  const percentage = value <= 1 ? value * 100 : value
  
  return `${percentage.toFixed(1)}%`
}

// 日付フォーマット関数
export const formatDate = (date) => {
  if (!date) return ''
  
  const d = date instanceof Date ? date : new Date(date)
  const now = new Date()
  const diff = now - d
  
  // 24時間以内
  if (diff < 24 * 60 * 60 * 1000) {
    const hours = Math.floor(diff / (60 * 60 * 1000))
    if (hours === 0) {
      const minutes = Math.floor(diff / (60 * 1000))
      return minutes === 0 ? 'たった今' : `${minutes}分前`
    }
    return `${hours}時間前`
  }
  
  // 7日以内
  if (diff < 7 * 24 * 60 * 60 * 1000) {
    const days = Math.floor(diff / (24 * 60 * 60 * 1000))
    return `${days}日前`
  }
  
  // それ以外は日付表示
  return d.toLocaleDateString('ja-JP', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  })
}

// 日付範囲フォーマット関数
export const formatDateRange = (startDate, endDate) => {
  const start = startDate instanceof Date ? startDate : new Date(startDate)
  const end = endDate instanceof Date ? endDate : new Date(endDate)
  
  const formatOptions = {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }
  
  return `${start.toLocaleDateString('ja-JP', formatOptions)} 〜 ${end.toLocaleDateString('ja-JP', formatOptions)}`
}

// 時間フォーマット関数（秒を分:秒形式に）
export const formatDuration = (seconds) => {
  if (!seconds || seconds < 0) return '0:00'
  
  const minutes = Math.floor(seconds / 60)
  const remainingSeconds = seconds % 60
  
  return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`
}

// バイト数フォーマット関数
export const formatBytes = (bytes) => {
  if (!bytes || bytes === 0) return '0 B'
  
  const units = ['B', 'KB', 'MB', 'GB', 'TB']
  const index = Math.floor(Math.log(bytes) / Math.log(1024))
  
  return `${(bytes / Math.pow(1024, index)).toFixed(2)} ${units[index]}`
}

// 通貨フォーマット関数
export const formatCurrency = (amount, currency = 'JPY') => {
  if (amount === null || amount === undefined) return '¥0'
  
  return new Intl.NumberFormat('ja-JP', {
    style: 'currency',
    currency: currency,
    minimumFractionDigits: 0
  }).format(amount)
}

// 変化率フォーマット関数
export const formatChange = (value) => {
  if (value === null || value === undefined) return '±0%'
  
  const sign = value >= 0 ? '+' : ''
  return `${sign}${value.toFixed(1)}%`
}