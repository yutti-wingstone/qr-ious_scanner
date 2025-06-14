# Google Safe Browsing API 設定手順

このドキュメントでは、QR-ious ScannerでGoogle Safe Browsing APIを有効にするための設定手順を説明します。

## 1. Google Cloud Consoleでプロジェクトを設定

1. [Google Cloud Console](https://console.cloud.google.com/)にアクセス
2. プロジェクトを選択（または新規作成）
3. 左側メニューから「APIとサービス」→「ライブラリ」を選択

## 2. Safe Browsing APIを有効化

1. 検索バーで「Safe Browsing API」を検索
2. 「Safe Browsing API」をクリック
3. 「有効にする」ボタンをクリック

## 3. APIキーを作成

1. 「APIとサービス」→「認証情報」を選択
2. 「認証情報を作成」→「APIキー」をクリック
3. 作成されたAPIキーをコピー

## 4. APIキーを制限（推奨）

1. 作成したAPIキーの「編集」をクリック
2. 「アプリケーションの制限」で以下を設定：
   - **IPアドレス（ウェブサーバー、cronジョブなど）** を選択
   - Firebase FunctionsはIPアドレスが動的なため、制限なしでも可
   - より安全にするには、サービスアカウントの使用を検討

3. 「APIの制限」で以下を設定：
   - 「キーを制限」を選択
   - 「Safe Browsing API」のみを選択

### 代替案：サービスアカウントの使用（より安全）

Firebase Functionsでは、デフォルトでサービスアカウントが使用されるため、APIキーの代わりにApplication Default Credentials (ADC)を使用することも可能です。

## 5. Firebase Functions (Gen2) に環境変数を設定

### 方法1: .env ファイルを使用（推奨）

1. `functions/.env`ファイルを作成（存在しない場合）
2. 以下を追加：
```
GOOGLE_SAFEBROWSING_API_KEY=YOUR_API_KEY
```

3. `.gitignore`に`.env`が含まれていることを確認

### 方法2: Google Secret Managerを使用（より安全）

```bash
# Secret を作成
firebase functions:secrets:create GOOGLE_SAFEBROWSING_API_KEY

# 値を入力するプロンプトが表示されるので、APIキーを入力
```

### ローカル開発環境：
1. `.env.local` ファイルを作成
2. 以下を追加：
```
GOOGLE_SAFEBROWSING_API_KEY=YOUR_API_KEY
```

または、エミュレータ起動時に自動的にプロンプトが表示されます：
```bash
firebase emulators:start --only functions
# "Enter a value for GOOGLE_SAFEBROWSING_API_KEY:" と表示されたらAPIキーを入力
```

## 6. デプロイ

```bash
# Functions をデプロイ
firebase deploy --only functions

# 全体をデプロイ
firebase deploy
```

## 動作確認

1. QRコードスキャナーでURLをスキャン
2. Functions のログで以下を確認：
   - `Using cached safety check for:` - キャッシュが使用されている
   - `Error checking URL safety:` - エラーが発生していないか

## トラブルシューティング

### Secret Manager使用時の注意点

1. **権限エラーが出る場合**
   ```bash
   # プロジェクトで Secret Manager API を有効化
   gcloud services enable secretmanager.googleapis.com
   ```

2. **ローカル環境でSecretが読み込まれない場合**
   - `.env.local` ファイルに値を設定
   - または、エミュレータ起動時にプロンプトで入力

3. **デプロイ時のエラー**
   ```bash
   # Secret の権限を確認
   firebase functions:secrets:get GOOGLE_SAFEBROWSING_API_KEY
   
   # 必要に応じて権限を付与
   firebase functions:secrets:set GOOGLE_SAFEBROWSING_API_KEY
   ```

### キャッシュのクリア
Firestoreの`url_safety_cache`コレクションから該当するドキュメントを削除

## 注意事項

- Google Safe Browsing APIは無料で利用可能ですが、適切な使用が求められます
- キャッシュ機能により、同じURLの重複チェックを避けています
- 安全なURLは7日間、危険なURLは1日間キャッシュされます