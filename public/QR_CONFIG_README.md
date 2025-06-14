# QRコード設定ガイド

このガイドでは、ランディングページのQRコード画像を設定する方法を説明します。

## 設定手順

1. **設定ファイルの準備**
   - `public/qr-config-example.js` を `public/qr-config.js` にコピーしてください
   - または、既存の `public/qr-config.js` を編集してください

2. **QRコードの設定**
   以下の場所にQRコードが表示されます：

   ### メインQRコード（mainQR）
   - 場所：ヒーローセクションの中央のスマートフォン内
   - サイズ：65x65px
   - 用途：メインのスキャナー機能を表現

   ### デバイスQRコード（device1QR〜device6QR）
   - 場所：ヒーローセクション内の周囲のデバイス
   - サイズ：24x24px
   - 用途：ネットワーク接続を視覚的に表現

   ### アクセスQRコード（accessQR）
   - 場所：「スマートフォンで今すぐ体験」セクション
   - サイズ：150x150px
   - 用途：PCユーザーがモバイルでアクセスするため

## 設定例

### オンラインQRコード生成サービスを使用
```javascript
window.QR_CONFIG = {
  mainQR: 'url(https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=https://your-app.com)',
  device1QR: 'url(https://api.qrserver.com/v1/create-qr-code/?size=60x60&data=https://example.com/1)',
  // ... 他のQRコード
};
```

### ローカル画像を使用
```javascript
window.QR_CONFIG = {
  mainQR: 'url(/images/qr-codes/main.png)',
  device1QR: 'url(/images/qr-codes/device1.png)',
  // ... 他のQRコード
};
```

## 画像の準備

1. **推奨フォーマット**: PNG（透過背景推奨）
2. **推奨サイズ**:
   - mainQR: 150x150px以上
   - deviceQR: 60x60px以上
   - accessQR: 200x200px以上

3. **画像の配置**:
   - `public/images/qr-codes/` フォルダを作成
   - QRコード画像を配置

## 注意事項

- 画像URLは必ず `url()` で囲んでください
- 相対パスは `/` から始めてください（publicフォルダが基準）
- 外部URLを使用する場合は、HTTPSを使用してください
- 設定を空にすると、デフォルトのプレースホルダーが表示されます

## トラブルシューティング

### QRコードが表示されない場合
1. ブラウザの開発者ツールでコンソールエラーを確認
2. 画像URLが正しいか確認
3. `url()` の記述が正しいか確認

### 画像がぼやける場合
- より高解像度の画像を使用してください
- SVG形式のQRコードを使用することも可能です