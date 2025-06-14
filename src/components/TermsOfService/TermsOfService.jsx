import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

function TermsOfService() {
  const navigate = useNavigate();

  return (
    <div className="terms-page">
      <style>{`
        .terms-page {
          min-height: 100vh;
          background: #f5f5f5;
          padding: 20px;
          padding-top: 40px;
          position: relative;
        }

        .terms-container {
          max-width: 800px;
          margin: 0 auto;
          background: white;
          border-radius: 20px;
          box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
          padding: 40px;
        }

        .terms-header {
          text-align: center;
          margin-bottom: 40px;
        }

        .terms-title {
          font-size: 32px;
          font-weight: 700;
          color: #2d3748;
          margin-bottom: 16px;
        }

        .terms-date {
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

        .terms-content {
          color: #4a5568;
          line-height: 1.8;
        }

        .terms-content h2 {
          font-size: 24px;
          font-weight: 700;
          color: #2d3748;
          margin-top: 40px;
          margin-bottom: 20px;
        }

        .terms-content h3 {
          font-size: 20px;
          font-weight: 600;
          color: #2d3748;
          margin-top: 30px;
          margin-bottom: 16px;
        }

        .terms-content p {
          margin-bottom: 16px;
        }

        .terms-content ul {
          margin-bottom: 16px;
          padding-left: 30px;
        }

        .terms-content li {
          margin-bottom: 8px;
        }

        .terms-intro {
          background: #fff8f0;
          border-left: 4px solid #ff8c00;
          padding: 20px;
          margin-bottom: 30px;
          border-radius: 8px;
        }

        .terms-contact {
          background: #f8f9fa;
          border-radius: 12px;
          padding: 24px;
          margin-top: 40px;
        }

        .terms-contact h3 {
          margin-top: 0;
        }

        .important-note {
          background: #fef2f2;
          border-left: 4px solid #ef4444;
          padding: 16px;
          margin: 20px 0;
          border-radius: 8px;
        }

        .important-note strong {
          color: #dc2626;
        }

        @media (max-width: 768px) {
          .terms-container {
            padding: 30px 20px;
          }

          .terms-title {
            font-size: 28px;
          }

          .terms-content h2 {
            font-size: 20px;
          }

          .terms-content h3 {
            font-size: 18px;
          }
        }
      `}</style>

      <div className="terms-container">
        <button 
          className="back-button" 
          onClick={() => navigate('/')}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M19 12H5M12 19l-7-7 7-7"/>
          </svg>
          トップに戻る
        </button>

        <div className="terms-header">
          <h1 className="terms-title">利用規約</h1>
          <p className="terms-date">最終更新日：2025年1月8日</p>
        </div>

        <div className="terms-content">
          <div className="terms-intro">
            <p>
              この利用規約（以下「本規約」といいます。）は、Growth&Growth,inc.（以下「当社」といいます。）が提供するQR-ious Scanner（以下「本サービス」といいます。）の利用条件を定めるものです。ユーザーの皆様（以下「ユーザー」といいます。）には、本規約に同意いただいた上で、本サービスをご利用いただきます。
            </p>
          </div>

          <h2>第1条（適用）</h2>
          <p>
            本規約は、ユーザーと当社との間の本サービスの利用に関わる一切の関係に適用されるものとします。
          </p>

          <h2>第2条（利用登録）</h2>
          <p>
            本サービスは、登録不要でご利用いただけます。ただし、一部の機能については、属性情報の設定が必要となる場合があります。
          </p>

          <h2>第3条（本サービスの提供）</h2>
          <p>当社は、ユーザーに対し、以下のサービスを提供します：</p>
          <ul>
            <li>QRコードのスキャン機能</li>
            <li>スキャン履歴の保存・管理機能</li>
            <li>共有スキャン機能（他のユーザーのスキャン情報の閲覧）</li>
            <li>危険なサイトの検出・警告機能</li>
            <li>その他、当社が定める機能</li>
          </ul>

          <h2>第4条（禁止事項）</h2>
          <p>ユーザーは、本サービスの利用にあたり、以下の行為をしてはなりません：</p>
          <ul>
            <li>法令または公序良俗に違反する行為</li>
            <li>犯罪行為に関連する行為</li>
            <li>当社のサーバーまたはネットワークの機能を破壊したり、妨害したりする行為</li>
            <li>当社のサービスの運営を妨害するおそれのある行為</li>
            <li>他のユーザーに関する個人情報等を収集または蓄積する行為</li>
            <li>他のユーザーに成りすます行為</li>
            <li>本サービスを通じて、悪意のあるQRコードを意図的に拡散する行為</li>
            <li>不正なQRコードを作成・配布する行為</li>
            <li>その他、当社が不適切と判断する行為</li>
          </ul>

          <div className="important-note">
            <p>
              <strong>重要：</strong>本サービスはQRコードの安全性チェック機能を提供していますが、すべての危険を検出できるわけではありません。最終的なアクセスの判断は、ユーザー自身の責任で行ってください。
            </p>
          </div>

          <h2>第5条（知的財産権）</h2>
          <p>
            本サービスおよび本サービスに関連する一切の情報についての著作権およびその他の知的財産権はすべて当社または当社にその利用を許諾した権利者に帰属し、ユーザーは無断で複製、譲渡、貸与、翻訳、改変、転載、公衆送信（送信可能化を含みます。）、伝送、配布、出版、営業使用等をしてはならないものとします。
          </p>

          <h2>第6条（データの取り扱い）</h2>
          <p>
            当社は、本サービスを通じて収集したデータを、個人を特定できない形で統計化・分析し、マーケティングレポートやトレンド分析等に活用する場合があります。詳細は、プライバシーポリシーをご確認ください。
          </p>

          <h2>第7条（保証の否認および免責事項）</h2>
          <ol>
            <li>
              当社は、本サービスに事実上または法律上の瑕疵（安全性、信頼性、正確性、完全性、有効性、特定の目的への適合性、セキュリティなどに関する欠陥、エラーやバグ、権利侵害などを含みます。）がないことを明示的にも黙示的にも保証しておりません。
            </li>
            <li>
              当社は、本サービスによってユーザーに生じたあらゆる損害について、一切の責任を負いません。ただし、本サービスに関する当社とユーザーとの間の契約（本規約を含みます。）が消費者契約法に定める消費者契約となる場合、この免責規定は適用されません。
            </li>
            <li>
              前項ただし書に定める場合であっても、当社は、当社の過失（重過失を除きます。）による債務不履行または不法行為によりユーザーに生じた損害のうち特別な事情から生じた損害（当社またはユーザーが損害発生につき予見し、または予見し得た場合を含みます。）について一切の責任を負いません。
            </li>
          </ol>

          <h2>第8条（サービス内容の変更等）</h2>
          <p>
            当社は、ユーザーに通知することなく、本サービスの内容を変更しまたは本サービスの提供を中止することができるものとし、これによってユーザーに生じた損害について一切の責任を負いません。
          </p>

          <h2>第9条（利用規約の変更）</h2>
          <p>
            当社は、必要と判断した場合には、ユーザーに通知することなくいつでも本規約を変更することができるものとします。なお、本規約の変更後、本サービスの利用を開始した場合には、当該ユーザーは変更後の規約に同意したものとみなします。
          </p>

          <h2>第10条（通知または連絡）</h2>
          <p>
            ユーザーと当社との間の通知または連絡は、当社の定める方法によって行うものとします。
          </p>

          <h2>第11条（権利義務の譲渡の禁止）</h2>
          <p>
            ユーザーは、当社の書面による事前の承諾なく、利用契約上の地位または本規約に基づく権利もしくは義務を第三者に譲渡し、または担保に供することはできません。
          </p>

          <h2>第12条（準拠法・裁判管轄）</h2>
          <ol>
            <li>本規約の解釈にあたっては、日本法を準拠法とします。</li>
            <li>本サービスに関して紛争が生じた場合には、東京地方裁判所を専属的合意管轄とします。</li>
          </ol>

          <div className="terms-contact">
            <h3>お問い合わせ</h3>
            <p>本利用規約に関するお問い合わせは、以下までお願いいたします：</p>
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

export default TermsOfService;