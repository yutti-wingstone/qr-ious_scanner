// URL正規化の設定
export const URL_CONFIG = {
  // トラッキングパラメータのリスト（随時更新可能）
  trackingParams: [
    // Google Analytics / Google Ads
    'utm_source',
    'utm_medium',
    'utm_campaign',
    'utm_term',
    'utm_content',
    'gclid',
    '_ga',
    '_gac',
    
    // Facebook
    'fbclid',
    
    // Microsoft Ads
    'msclkid',
    
    // Mailchimp
    'mc_cid',
    'mc_eid',
    
    // Twitter
    'twclid',
    
    // TikTok
    'ttclid',
    
    // 一般的なトラッキングパラメータ
    'ref',
    'referrer',
    'source',
    'origin',
    'campaign',
    
    // アフィリエイト
    'affiliate',
    'partner',
    
    // セッション・一時的なパラメータ
    'session',
    'token',
    'timestamp',
    
    // 今後追加する場合はここに記載
    // 'new_tracking_param',
  ],
  
  // 保持するパラメータの最大数
  maxParams: 3,
  
  // ドメイン別の特殊ルール（将来的な拡張用）
  domainSpecificRules: {
    'youtube.com': {
      requiredParams: ['v', 't'], // 動画IDと再生時間
      priority: ['v', 't'] // 優先順位
    },
    'youtu.be': {
      // 短縮URLはパスに動画IDがある
      treatPathAsParam: true
    },
    'amazon.co.jp': {
      requiredParams: ['dp'], // 商品ID
      pathPatterns: ['/dp/'] // パスに商品IDが含まれる
    },
    'twitter.com': {
      requiredParams: ['s'], // 共有元
    },
    'x.com': {
      requiredParams: ['s'], // 共有元
    }
  }
};

// 設定のバージョン（キャッシュ管理用）
export const CONFIG_VERSION = '1.0.0';