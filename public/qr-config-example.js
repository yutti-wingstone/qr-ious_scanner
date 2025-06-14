// QRコード画像の設定例
// このファイルをqr-config.jsとしてコピーして、実際のQRコード画像URLを設定してください

window.QR_CONFIG = {
  // メインスキャナーのQRコード（中央の大きなスマホ内）
  // 例: あなたのサービスのQRコード
  mainQR: 'url(https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=https://example.com/scanner)',
  
  // 周囲のデバイスのQRコード
  // 例: 様々なサービスやウェブサイトのQRコード
  device1QR: 'url(https://api.qrserver.com/v1/create-qr-code/?size=60x60&data=https://example.com/menu)',
  device2QR: 'url(https://api.qrserver.com/v1/create-qr-code/?size=60x60&data=https://example.com/promo)',
  device3QR: 'url(https://api.qrserver.com/v1/create-qr-code/?size=60x60&data=https://example.com/contact)',
  device4QR: 'url(https://api.qrserver.com/v1/create-qr-code/?size=60x60&data=https://example.com/location)',
  device5QR: 'url(https://api.qrserver.com/v1/create-qr-code/?size=60x60&data=https://example.com/event)',
  device6QR: 'url(https://api.qrserver.com/v1/create-qr-code/?size=60x60&data=https://example.com/signup)',
  
  // PCユーザー向けアクセス用QRコード
  // 例: モバイル版へのアクセスURL
  accessQR: 'url(https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=https://qr-ious-scanner.web.app)',
};

// ローカルの画像を使用する場合の例：
// window.QR_CONFIG = {
//   mainQR: 'url(/images/qr-codes/main-qr.png)',
//   device1QR: 'url(/images/qr-codes/device1-qr.png)',
//   device2QR: 'url(/images/qr-codes/device2-qr.png)',
//   device3QR: 'url(/images/qr-codes/device3-qr.png)',
//   device4QR: 'url(/images/qr-codes/device4-qr.png)',
//   device5QR: 'url(/images/qr-codes/device5-qr.png)',
//   device6QR: 'url(/images/qr-codes/device6-qr.png)',
//   accessQR: 'url(/images/qr-codes/access-qr.png)',
// };