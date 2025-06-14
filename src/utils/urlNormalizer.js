import { URL_CONFIG } from '../config/urlConfig';

/**
 * URLを正規化する
 * - トラッキングパラメータを除外
 * - パラメータを最大3つに制限
 * - ドメイン別の特殊ルールを適用
 * 
 * @param {string} url - 正規化するURL
 * @returns {string} 正規化されたURL
 */
export const normalizeURL = (url) => {
  try {
    const urlObj = new URL(url);
    const hostname = urlObj.hostname;
    
    // ドメイン別の特殊ルールをチェック
    const domainRule = URL_CONFIG.domainSpecificRules[hostname];
    
    // トラッキングパラメータを除外
    URL_CONFIG.trackingParams.forEach(param => {
      urlObj.searchParams.delete(param);
    });
    
    // 残りのパラメータを処理
    let params = Array.from(urlObj.searchParams.entries());
    
    // ドメイン別の必須パラメータがある場合
    if (domainRule && domainRule.requiredParams) {
      const requiredParams = [];
      const otherParams = [];
      
      params.forEach(([key, value]) => {
        if (domainRule.requiredParams.includes(key)) {
          requiredParams.push([key, value]);
        } else {
          otherParams.push([key, value]);
        }
      });
      
      // 必須パラメータを優先して、最大数まで保持
      params = [...requiredParams, ...otherParams].slice(0, URL_CONFIG.maxParams);
    } else {
      // 通常は最初の3つを保持
      params = params.slice(0, URL_CONFIG.maxParams);
    }
    
    // 新しいパラメータをセット
    const newParams = new URLSearchParams();
    params.forEach(([key, value]) => {
      newParams.set(key, value);
    });
    urlObj.search = newParams.toString();
    
    return urlObj.toString();
  } catch (error) {
    // 無効なURLの場合はそのまま返す
    console.error('URL normalization error:', error);
    return url;
  }
};

/**
 * 2つのURLが同じコンテンツを指しているかチェック
 * 
 * @param {string} url1 - 比較するURL1
 * @param {string} url2 - 比較するURL2
 * @returns {boolean} 同じコンテンツを指している場合true
 */
export const isSameContent = (url1, url2) => {
  return normalizeURL(url1) === normalizeURL(url2);
};

/**
 * URLからドメインを取得
 * 
 * @param {string} url - URL
 * @returns {string} ドメイン名
 */
export const getDomain = (url) => {
  try {
    const urlObj = new URL(url);
    return urlObj.hostname;
  } catch (error) {
    return '';
  }
};