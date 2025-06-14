import React, { useState, useEffect } from 'react'
import './Modals.css'

// ビューポート高さを動的に取得するカスタムフック
const useViewportHeight = () => {
  const [height, setHeight] = useState(window.innerHeight);

  useEffect(() => {
    const handleResize = () => {
      setHeight(window.innerHeight);
    };

    const handleOrientationChange = () => {
      // orientationchangeの後に少し遅延を入れてサイズを再計算
      setTimeout(() => {
        setHeight(window.innerHeight);
      }, 100);
    };

    window.addEventListener('resize', handleResize);
    window.addEventListener('orientationchange', handleOrientationChange);

    // 初期化時にも実行
    handleResize();

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('orientationchange', handleOrientationChange);
    };
  }, []);

  return height;
};

function DisclaimerModal({ onAccept }) {
  const viewportHeight = useViewportHeight();
  return (
    <div 
      className="modal-overlay"
      style={{
        height: `${viewportHeight}px`,
        minHeight: `${viewportHeight}px`
      }}
    >
      <div className="modal-container disclaimer-modal">
        <div className="modal-header">
          <h2>QR-ious Scannerへようこそ</h2>
        </div>
        
        <div className="modal-body">
          <div className="important-points">
            <h3>🔍 ご利用にあたって</h3>
            <div className="point-list">
              <div className="point-item">
                <span className="point-icon">📱</span>
                <p>スキャンしたQRコードは<strong>他のユーザーと共有</strong>される場合があります</p>
              </div>
              <div className="point-item">
                <span className="point-icon">📍</span>
                <p>位置情報は<strong>都道府県・市区町村レベル</strong>でのみ取得します</p>
              </div>
              <div className="point-item">
                <span className="point-icon">🔒</span>
                <p>個人を特定する情報は<strong>収集しません</strong></p>
              </div>
              <div className="point-item">
                <span className="point-icon">⚠️</span>
                <p>個人情報を含むQRコードの共有は<strong>お控えください</strong></p>
              </div>
            </div>
          </div>
          
          <div className="detailed-terms">
            <h4>利用規約</h4>
            <div className="terms-content">
          <div className="terms-section">
            <h3>第1条（サービスの提供）</h3>
            <p>QR-ious Scanner（以下、「本サービス」）は、QRコードの読み取りおよび共有機能を提供するWebアプリケーションです。</p>
          </div>

          <div className="terms-section">
            <h3>第2条（利用条件）</h3>
            <p>1. 本サービスの利用は、本規約に同意いただいた方に限ります。</p>
            <p>2. 本サービスは無料でご利用いただけます。</p>
            <p>3. インターネット接続に必要な通信料は利用者の負担となります。</p>
          </div>

          <div className="terms-section">
            <h3>第3条（個人情報の取り扱い）</h3>
            <p>1. 本サービスは、以下の情報を取得・利用します：</p>
            <ul>
              <li>スキャンしたQRコードの内容</li>
              <li>おおよその位置情報（都道府県・市区町村レベル）</li>
              <li>性別・年齢層（任意設定）</li>
              <li>匿名のユーザーID（自動生成）</li>
            </ul>
            <p>2. 取得した情報は、サービス向上および統計情報として利用します。</p>
            <p>3. 個人を特定する情報は収集しません。</p>
          </div>

          <div className="terms-section">
            <h3>第4条（共有機能について）</h3>
            <p>1. スキャンしたQRコードの内容は、利用者の操作により他のユーザーと共有される場合があります。</p>
            <p>2. 共有される情報には、QRコードの内容、おおよその位置情報、設定された属性情報が含まれます。</p>
            <p>3. 一度共有された情報は削除できません。</p>
          </div>

          <div className="terms-section">
            <h3>第5条（禁止事項）</h3>
            <p>利用者は、以下の行為を行ってはなりません：</p>
            <ul>
              <li>法令に違反する行為</li>
              <li>他者の権利を侵害する行為</li>
              <li>個人情報や機密情報を含むQRコードの共有</li>
              <li>本サービスの運営を妨害する行為</li>
              <li>その他、運営者が不適切と判断する行為</li>
            </ul>
          </div>

          <div className="terms-section">
            <h3>第6条（免責事項）</h3>
            <p>1. 本サービスは現状有姿で提供され、運営者は本サービスの完全性、正確性、有用性等について保証しません。</p>
            <p>2. QRコードの読み取り結果やリンク先の安全性について、運営者は責任を負いません。</p>
            <p>3. 本サービスの利用により生じた損害について、運営者は一切の責任を負いません。</p>
          </div>

          <div className="terms-section">
            <h3>第7条（サービスの変更・終了）</h3>
            <p>運営者は、利用者への事前通知なく、本サービスの内容を変更または終了することができます。</p>
          </div>

          <div className="terms-section">
            <h3>第8条（規約の変更）</h3>
            <p>運営者は、必要に応じて本規約を変更することができます。変更後の規約は、本サービス上に掲載された時点で効力を生じます。</p>
          </div>

          <div className="terms-section">
            <h3>第9条（準拠法・管轄）</h3>
            <p>本規約は日本法に準拠し、本サービスに関する紛争は東京地方裁判所を第一審の専属的合意管轄裁判所とします。</p>
          </div>

              <div className="terms-footer">
                <p>制定日：2024年12月20日</p>
                <p>QR-ious Scanner 運営チーム</p>
              </div>
            </div>
          </div>
        </div>
        
        <div className="modal-actions">
          <button className="modal-accept-btn" onClick={onAccept}>
            同意して始める
          </button>
        </div>
      </div>
    </div>
  )
}

export default DisclaimerModal