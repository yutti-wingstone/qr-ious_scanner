# QR-ious Scanner コードベースドキュメント

## プロジェクト概要

QR-ious Scannerは、QRコードをスキャンし、その情報をリアルタイムで共有するソーシャルQRコードスキャナーアプリケーションです。ReactとFirebaseを使用して構築され、モバイルファーストのデザインを採用しています。

## 技術スタック

- **フロントエンド**: React 19.1.0
- **ビルドツール**: Vite 5.0.0
- **バックエンド**: Firebase (Firestore, Functions, Hosting)
- **QRライブラリ**: html5-qrcode 2.3.8
- **デプロイリージョン**: asia-northeast1 (東京)

## ディレクトリ構造

```
qr-ious_scanner/
├── dist/                    # ビルド後の静的ファイル
├── functions/              # Firebase Cloud Functions
├── src/                    # ソースコード
│   ├── components/         # Reactコンポーネント
│   ├── services/           # サービスレイヤー
│   ├── contexts/           # React Context（現在未使用）
│   └── hooks/              # カスタムフック（現在未使用）
├── firebase.json           # Firebase設定
├── firestore.rules         # Firestoreセキュリティルール
├── firestore.indexes.json  # Firestoreインデックス
├── index.html              # HTMLエントリーポイント
├── package.json            # プロジェクト依存関係
└── vite.config.js          # Vite設定
```

## 主要ファイルの説明

### 設定ファイル

#### `package.json`
- **目的**: プロジェクトの依存関係とスクリプトを定義
- **主要な依存関係**:
  - React 19.1.0: UIフレームワーク
  - Firebase 10.7.0: バックエンドサービス
  - html5-qrcode 2.3.8: QRコードスキャニング
- **スクリプト**:
  - `dev`: 開発サーバー起動（ポート3000）
  - `build`: プロダクションビルド
  - `preview`: ビルドのプレビュー

#### `vite.config.js`
- **目的**: Viteビルドツールの設定
- **機能**:
  - React Fast Refreshのサポート
  - 開発サーバーをポート3000で起動
  - ネットワーク経由のアクセスを許可

#### `SERVICE_CONCEPT.md`
- **目的**: サービスの詳細な仕様書
- **内容**:
  - ターゲットユーザー定義
  - 4フェーズの開発ロードマップ
  - データベーススキーマ
  - プライバシーポリシー
  - 収益化戦略

### Firebase関連

#### `firebase.json`
- **目的**: Firebase全体の設定
- **設定内容**:
  - Firestore: カスタムルールとインデックスを使用
  - Hosting: SPAとして`/dist`をホスティング
  - Functions: Node.js 20ランタイム

#### `firestore.rules`
- **目的**: データベースのセキュリティルール
- **現在の設定**: 読み書き両方を全ユーザーに許可（開発用）
- **注意**: 本番環境では厳格なルールが必要

#### `firestore.indexes.json`
- **目的**: クエリパフォーマンスの最適化
- **インデックス**:
  1. 人気の公開コンテンツ
  2. ユーザーコンテンツの重複チェック
  3. ユーザーコンテンツ履歴
  4. ユーザータイムライン
  5. 地域別公開コンテンツ

#### `functions/index.js`
- **目的**: サーバーサイドロジック
- **関数**:
  - `getLocationFromIP`: IP位置情報検出（GeoLite2使用）
  - `addLocationToScan`: スキャンに位置情報を自動追加

### Reactコンポーネント

#### エントリーポイント

##### `src/main.jsx`
- **目的**: Reactアプリケーションのブートストラップ
- **機能**: App コンポーネントをDOMにマウント

##### `src/App.jsx`
- **目的**: アプリケーション全体の制御
- **機能**:
  - デバイス検出（モバイル/デスクトップ）
  - タブナビゲーションの管理
  - 初回ユーザーフローの制御
  - デスクトップユーザー向けPromoPage表示

#### レイアウトコンポーネント

##### `src/components/Layout/Header.jsx`
- **目的**: アプリケーションヘッダー
- **機能**: ロゴとタイトルの表示

##### `src/components/Layout/MobileNav.jsx`
- **目的**: モバイル用ボトムナビゲーション
- **機能**: 4つのタブ（Scanner、Discover、History、Settings）

#### スキャナーコンポーネント

##### `src/components/Scanner/Scanner.jsx`
- **目的**: QRコードスキャン機能の実装
- **主要機能**:
  - リアルタイムQRコード検出
  - トーチ（フラッシュライト）切り替え
  - 自動カメラ選択（背面優先）
  - スキャン成功時の振動フィードバック
  - 重複スキャン防止（5秒間）
  - カメラ権限エラーハンドリング

##### `src/components/Scanner/ScanResult.jsx`
- **目的**: スキャン結果の表示
- **機能**:
  - URL検出とフォーマット
  - 長いURLの短縮表示
  - 直接リンク開く機能
  - 共有ボタンの統合

#### 共有コンポーネント

##### `src/components/ShareButton/ShareButton.jsx`
- **目的**: 汎用共有メカニズム
- **機能**:
  - Web Share APIの統合
  - クリップボードへのフォールバック
  - アニメーション付き状態遷移
  - シェアランクの表示
  - 複数のビジュアルバリアント

#### ディスカバーコンポーネント

##### `src/components/Discover/Discover.jsx`
- **目的**: コミュニティディスカバリーフィード
- **機能**:
  - 3つのタブビュー（みんなの、あなたの、似た属性の人の）
  - リアルタイムディスカバリーフィード
  - 位置情報と属性フィルタリング
  - 各ディスカバリーのシェアランク表示

#### 履歴コンポーネント

##### `src/components/History/History.jsx`
- **目的**: ローカルスキャン履歴管理
- **機能**:
  - 時系列順のQRコードリスト
  - 個別項目の削除
  - 一括履歴クリア
  - 相対・絶対時刻表示
  - 位置情報表示（利用可能な場合）

#### 設定コンポーネント

##### `src/components/Settings/Settings.jsx`
- **目的**: ユーザー設定と属性管理
- **機能**:
  - 性別と年齢層の選択
  - 設定の永続化
  - アプリバージョン表示
  - 開発環境でのリセット機能

#### モーダルコンポーネント

##### `src/components/Modals/DisclaimerModal.jsx`
- **目的**: 利用規約とプライバシーポリシーの承認
- **機能**:
  - 包括的な規約表示
  - ワンタイム表示（localStorageで追跡）

##### `src/components/Modals/AttributeSetupModal.jsx`
- **目的**: 初期ユーザー属性設定
- **機能**:
  - 性別と年齢層の選択
  - スキップオプション
  - localStorageとFirestoreへの保存

#### プロモーションコンポーネント

##### `src/components/PromoPage/PromoPage.jsx`
- **目的**: デスクトップ向けランディングページ
- **機能**:
  - 機能ハイライト
  - モバイルファーストメッセージング
  - モバイルアクセス用QRコードプレースホルダー

### サービス層

#### `src/services/firebase.js`
- **目的**: Firebaseとのデータ操作層
- **主要機能**:
  - 匿名ユーザーIDの生成と管理
  - スキャン履歴の保存（重複排除付き）
  - 公開共有機能
  - ディスカバリーフィードのロード
  - ランキングシステム
  - 位置情報の取得と保存

#### `src/services/share.js`
- **目的**: 共有機能のユーティリティ
- **機能**:
  - Web Share APIの使用（利用可能な場合）
  - クリップボードコピーへのフォールバック
  - シェアランクをメッセージに含める

### スタイリング

#### `src/style.css`
- **アプローチ**: モバイルファーストのモダンCSS
- **デザインシステム**:
  - カラーパレット: 紫のグラデーションテーマ (#667eea to #764ba2)
  - タイポグラフィ: システムフォントスタック
  - レイアウト: FlexboxとCSS Grid
  - アニメーション: スムーズなトランジションとキーフレームアニメーション

#### `src/enhanced_share_button.css`
- **目的**: プレミアム共有ボタンのスタイル
- **特徴**:
  - オレンジから黄色へのグラデーション背景
  - 稲妻エフェクトのCSSアニメーション
  - インタラクティブな状態（ホバー、アクティブ、共有中、共有済み）

## データフロー

1. **ユーザー認証**: 匿名IDをlocalStorageに保存
2. **QRスキャン**: html5-qrcodeでスキャン → Firestoreに保存
3. **ディスカバリー**: Firestoreからリアルタイムでデータを取得
4. **共有**: Web Share APIまたはクリップボードコピー
5. **位置情報**: Cloud FunctionsでIPから位置を特定

## セキュリティとプライバシー

- 匿名ユーザーIDの使用
- オプションの属性共有
- ローカルストレージでのユーザー設定
- UIでの明確なプライバシーインジケーター
- IPアドレスはサーバーサイドのみで処理

## パフォーマンス最適化

- 重複スキャンのデバウンシング
- 位置情報のキャッシング
- Firestoreの複合インデックス
- 遅延読み込みとコード分割（Vite経由）

## 開発環境のセットアップ

```bash
# 依存関係のインストール
npm install

# 開発サーバーの起動
npm run dev

# プロダクションビルド
npm run build

# Functions のデプロイ
firebase deploy --only functions

# 全体のデプロイ
firebase deploy
```

## 今後の改善点

1. Firestoreルールの強化（認証要件の追加）
2. エラーハンドリングの改善
3. オフラインサポート
4. 国際化対応
5. テストの追加
6. パフォーマンスモニタリング