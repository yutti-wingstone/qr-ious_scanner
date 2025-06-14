import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

function PrivacyPolicy() {
  const navigate = useNavigate();

  return (
    <div className="privacy-policy-page">
      <style>{`
        .privacy-policy-page {
          min-height: 100vh;
          background: #f5f5f5;
          padding: 20px;
          padding-top: 40px;
          position: relative;
        }

        .privacy-container {
          max-width: 800px;
          margin: 0 auto;
          background: white;
          border-radius: 20px;
          box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
          padding: 40px;
        }

        .privacy-header {
          text-align: center;
          margin-bottom: 40px;
        }

        .privacy-title {
          font-size: 32px;
          font-weight: 700;
          color: #2d3748;
          margin-bottom: 16px;
        }

        .privacy-date {
          font-size: 16px;
          color: #718096;
        }

        .back-button {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          color: #ff8c00;
          text-decoration: none;
          font-size: 16px;
          font-weight: 500;
          margin-bottom: 30px;
          cursor: pointer;
          transition: opacity 0.3s ease;
        }

        .back-button:hover {
          opacity: 0.8;
        }

        .privacy-content {
          color: #4a5568;
          line-height: 1.8;
        }

        .privacy-content h2 {
          font-size: 24px;
          font-weight: 700;
          color: #2d3748;
          margin-top: 40px;
          margin-bottom: 20px;
        }

        .privacy-content h3 {
          font-size: 20px;
          font-weight: 600;
          color: #2d3748;
          margin-top: 30px;
          margin-bottom: 16px;
        }

        .privacy-content p {
          margin-bottom: 16px;
        }

        .privacy-content ul {
          margin-bottom: 16px;
          padding-left: 30px;
        }

        .privacy-content li {
          margin-bottom: 8px;
        }

        .privacy-intro {
          background: #fff8f0;
          border-left: 4px solid #ff8c00;
          padding: 20px;
          margin-bottom: 30px;
          border-radius: 8px;
        }

        .privacy-contact {
          background: #f8f9fa;
          border-radius: 12px;
          padding: 24px;
          margin-top: 40px;
        }

        .privacy-contact h3 {
          margin-top: 0;
        }

        @media (max-width: 768px) {
          .privacy-container {
            padding: 30px 20px;
          }

          .privacy-title {
            font-size: 28px;
          }

          .privacy-content h2 {
            font-size: 20px;
          }

          .privacy-content h3 {
            font-size: 18px;
          }
        }
      `}</style>

      <div className="privacy-container">
        <button 
          className="back-button" 
          onClick={() => navigate('/')}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M19 12H5M12 19l-7-7 7-7"/>
          </svg>
          トップに戻る
        </button>

        <div className="privacy-header">
          <h1 className="privacy-title">プライバシーポリシー</h1>
          <p className="privacy-date">最終更新日：2025年1月8日</p>
        </div>

        <div className="privacy-content">
          <div className="privacy-intro">
            <p>
              Growth&Growth,inc.（以下「当社」といいます。）は、QR-ious Scanner（以下「本サービス」といいます。）をご利用いただくお客様の個人情報保護の重要性について認識し、個人情報の保護に関する法律（以下「個人情報保護法」といいます。）を遵守すると共に、以下のプライバシーポリシーに従って、お客様の個人情報を適切に取り扱います。
            </p>
          </div>

          <h2>1. 収集する情報</h2>
          <p>当社は、本サービスの提供にあたり、以下の情報を収集する場合があります：</p>
          
          <h3>1.1 お客様から直接提供いただく情報</h3>
          <ul>
            <li>属性情報（生年、性別）※すべて任意入力、いつでも変更・削除可能</li>
            <li>お問い合わせ時の氏名、メールアドレス</li>
          </ul>

          <h3>1.2 サービス利用時に自動的に収集される情報</h3>
          <ul>
            <li>QRコードのスキャン履歴（URL、タイトル、説明文、OGP画像）</li>
            <li>スキャン日時</li>
            <li>位置情報（ブラウザのパーミッション許可をいただいた場合のみ取得し、都道府県レベルに変換して保存）</li>
            <li>デバイス情報（ブラウザの種類、OSなど）</li>
            <li>IPアドレス</li>
            <li>Cookieによる情報</li>
          </ul>

          <h3>1.3 外部サービスから取得する情報</h3>
          <ul>
            <li>スキャンしたURLのメタデータ（タイトル、説明、OGP情報）</li>
            <li>Google Safe Browsing APIによる安全性情報</li>
          </ul>

          <h2>2. 利用目的</h2>
          <p>収集した情報は、以下の目的で利用いたします：</p>
          <ul>
            <li>QRコードスキャン機能の提供</li>
            <li>スキャン履歴の保存・表示</li>
            <li>共有スキャン機能の提供（位置情報、属性情報に基づく表示）</li>
            <li>危険なサイトの検出・警告表示</li>
            <li>サービスの改善・新機能開発</li>
            <li>統計データ・分析レポートの作成</li>
            <li>マーケティング調査・トレンド分析</li>
            <li>匿名化・統計化したデータの第三者への提供</li>
            <li>お問い合わせへの対応</li>
            <li>セキュリティ保持・不正利用防止</li>
          </ul>

          <h2>3. 情報の共有・公開について</h2>
          <h3>3.1 共有スキャン機能</h3>
          <p>
            お客様がスキャンしたQRコードの情報は、「共有スキャン」として他のユーザーに公開される場合があります。
            公開される情報は以下の通りです：
          </p>
          <ul>
            <li>スキャンしたURL</li>
            <li>ページのタイトル・説明文</li>
            <li>スキャン日時</li>
            <li>都道府県情報（詳細な位置情報は含まれません）</li>
            <li>属性情報（年代・性別、設定している場合のみ）</li>
          </ul>
          <p>
            ※個人を特定できる情報（正確な位置情報、IPアドレスなど）は公開されません。
          </p>

          <h2>4. 個人情報の管理</h2>
          <p>
            当社は、個人情報の正確性及び安全性確保のために、以下のセキュリティ対策を実施し、個人情報の漏洩、滅失またはき損の防止に努めます：
          </p>
          <ul>
            <li>SSL/TLS暗号化通信の使用</li>
            <li>Firebaseセキュリティルールによるアクセス制御</li>
            <li>定期的なセキュリティ監査</li>
          </ul>

          <h2>5. データの保存期間</h2>
          <p>
            当社は、サービスの品質向上およびマーケティング分析のため、収集したデータを以下の期間保存します：
          </p>
          <ul>
            <li>スキャン履歴：無期限（永続的に保存）</li>
            <li>共有スキャン情報：無期限（永続的に保存）</li>
            <li>位置情報：詳細な位置情報は都道府県レベルに変換して保存（詳細な位置情報は保存されません）</li>
            <li>個人を特定できる情報：お客様から削除要請があった場合は速やかに削除</li>
          </ul>
          <p>
            ※保存されたデータは、個人を特定できない形で統計化・分析され、マーケティングレポートやトレンド分析に活用されます。
          </p>

          <h2>6. データの活用と第三者提供</h2>
          
          <h3>6.1 統計データの活用</h3>
          <p>
            当社は、収集したデータを統計化・匿名化した上で、以下の形式で活用または第三者に提供する場合があります：
          </p>
          <ul>
            <li>QRコード利用動向レポート（業界別、地域別、時間帯別など）</li>
            <li>消費者行動分析データ</li>
            <li>マーケティングトレンドレポート</li>
            <li>地域別アクセス統計</li>
          </ul>
          <p>
            ※これらのデータは完全に匿名化され、個人を特定できない形式で提供されます。
          </p>
          
          <h3>6.2 個人情報の第三者提供</h3>
          <p>
            当社は、以下の場合を除き、お客様の同意を得ることなく個人情報を第三者に提供することはありません：
          </p>
          <ul>
            <li>法令に基づく場合</li>
            <li>人の生命、身体または財産の保護のために必要がある場合</li>
            <li>公衆衛生の向上または児童の健全な育成の推進のために特に必要がある場合</li>
            <li>国の機関もしくは地方公共団体またはその委託を受けた者が法令の定める事務を遂行することに対して協力する必要がある場合</li>
          </ul>

          <h2>7. 外部サービスの利用</h2>
          <p>本サービスは、以下の外部サービスを利用しています：</p>
          <ul>
            <li><strong>Google Safe Browsing API</strong>：危険なサイトの検出</li>
            <li><strong>Firebase/Firestore</strong>：データの保存・管理</li>
            <li><strong>Firebase Hosting</strong>：サービスのホスティング</li>
          </ul>
          <p>
            これらのサービスは、それぞれ独自のプライバシーポリシーに従って情報を取り扱います。
          </p>

          <h2>8. Cookieの使用</h2>
          <p>
            本サービスは、サービスの利便性向上のためCookieを使用しています。
            Cookieは、免責事項への同意状態、属性設定などの保存に使用されます。
            ブラウザの設定によりCookieを無効にすることができますが、一部の機能が利用できなくなる場合があります。
          </p>

          <h2>9. お客様の権利</h2>
          <p>お客様は、以下の権利を有します：</p>
          <ul>
            <li>保存された個人情報の開示請求</li>
            <li>個人情報の訂正・追加・削除の請求</li>
            <li>個人情報の利用停止の請求</li>
            <li>位置情報の取得停止（ブラウザの位置情報設定から変更可能）</li>
          </ul>

          <h2>10. 未成年者の個人情報</h2>
          <p>
            本サービスは、13歳未満の方の利用を想定しておりません。
            13歳未満の方は、保護者の同意を得た上でご利用ください。
          </p>

          <h2>11. プライバシーポリシーの変更</h2>
          <p>
            当社は、必要に応じて、本プライバシーポリシーを変更することがあります。
            重要な変更がある場合は、サービス内でお知らせいたします。
          </p>

          <div className="privacy-contact">
            <h3>12. お問い合わせ</h3>
            <p>本プライバシーポリシーに関するお問い合わせは、以下までお願いいたします：</p>
            <p>
              <strong>Growth&Growth,inc.</strong><br />
              メール：info@growthgrowth.jp<br />
              お問い合わせフォーム：<a href="/contact">こちら</a>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default PrivacyPolicy;