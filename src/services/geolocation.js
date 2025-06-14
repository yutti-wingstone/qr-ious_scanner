import { findNearestCity } from '../data/japaneseCities';

// 位置情報の許可状態を取得
export async function getPermissionStatus() {
  if (!navigator.permissions || !navigator.permissions.query) {
    return 'unsupported';
  }
  
  try {
    const result = await navigator.permissions.query({ name: 'geolocation' });
    return result.state; // 'granted', 'denied', 'prompt'
  } catch (error) {
    console.error('Permission query failed:', error);
    return 'unsupported';
  }
}

// 現在位置を取得
export async function getCurrentPosition() {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Geolocation is not supported'));
      return;
    }
    
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude, accuracy } = position.coords;
        
        // 最寄りの都市を検索
        const nearestCity = findNearestCity(latitude, longitude);
        
        resolve({
          latitude,
          longitude,
          accuracy,
          ...nearestCity,
          method: 'geolocation'
        });
      },
      (error) => {
        reject(error);
      },
      {
        enableHighAccuracy: true,
        timeout: 30000, // 30秒に延長
        maximumAge: 0
      }
    );
  });
}

// 位置情報を含めたロケーション情報を取得
export async function getLocationWithPermission() {
  try {
    const status = await getPermissionStatus();
    
    if (status === 'granted') {
      // 許可済みの場合は位置情報を取得
      return await getCurrentPosition();
    } else if (status === 'prompt') {
      // まだ聞かれていない場合は、位置情報を要求
      // これによりブラウザの許可ダイアログが表示される
      return await getCurrentPosition();
    } else {
      // 拒否されている場合
      return {
        error: 'denied',
        message: '位置情報の使用が拒否されています'
      };
    }
  } catch (error) {
    console.error('Location error:', error);
    
    // エラーコードに基づいた詳細なメッセージ
    let message = '位置情報の取得に失敗しました';
    if (error.code === 1) {
      message = '位置情報の使用が拒否されています';
    } else if (error.code === 2) {
      message = '位置情報を取得できません。インターネット接続を確認してください';
    } else if (error.code === 3) {
      message = '位置情報の取得がタイムアウトしました。再度お試しください';
    }
    
    return {
      error: error.code || 'unknown',
      message: message
    };
  }
}

// ローカルストレージに位置情報を保存
export function saveLocationPreference(location) {
  console.log('Geolocation - saveLocationPreference called with:', location)
  if (location && !location.error) {
    const dataToSave = {
      city: location.city,
      region: location.region,
      latitude: location.latitude,
      longitude: location.longitude,
      method: location.method,
      timestamp: Date.now()
    }
    console.log('Geolocation - Saving to localStorage:', dataToSave)
    localStorage.setItem('userLocation', JSON.stringify(dataToSave));
    console.log('Geolocation - Verification after save:', localStorage.getItem('userLocation'))
  } else {
    console.log('Geolocation - Not saving due to error or null location')
  }
}

// 保存された位置情報を取得
export function getSavedLocation() {
  const saved = localStorage.getItem('userLocation');
  if (!saved) return null;
  
  try {
    const location = JSON.parse(saved);
    // 24時間以内のデータのみ有効とする
    if (Date.now() - location.timestamp < 24 * 60 * 60 * 1000) {
      return location;
    }
  } catch (error) {
    console.error('Failed to parse saved location:', error);
  }
  
  return null;
}

// 位置情報の許可をリセット（設定画面用）
export async function requestLocationPermission() {
  try {
    const location = await getCurrentPosition();
    saveLocationPreference(location);
    return location;
  } catch (error) {
    return {
      error: error.code || 'unknown',
      message: error.message
    };
  }
}