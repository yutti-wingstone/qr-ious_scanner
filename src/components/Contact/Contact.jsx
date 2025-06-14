import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

function Contact() {
  const navigate = useNavigate();

  useEffect(() => {
    // HubSpotフォームスクリプトを動的に追加
    const script = document.createElement('script');
    script.src = '//js.hsforms.net/forms/embed/v2.js';
    script.charset = 'utf-8';
    script.type = 'text/javascript';
    script.async = true;
    
    script.onload = () => {
      // スクリプトが読み込まれたらフォームを作成
      if (window.hbspt) {
        window.hbspt.forms.create({
          portalId: "49133980",
          formId: "622ca395-1d00-4be1-a7e4-a3df268b6c83",
          region: "na1",
          target: '#hubspotForm'
        });
      }
    };

    document.body.appendChild(script);

    // クリーンアップ
    return () => {
      document.body.removeChild(script);
    };
  }, []);

  return (
    <div className="contact-page">
      <style>{`
        .contact-page {
          min-height: 100vh;
          background: #f5f5f5;
          padding: 20px;
          padding-top: 40px;
          position: relative;
        }

        .contact-container {
          max-width: 800px;
          margin: 0 auto;
          background: white;
          border-radius: 20px;
          box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
          padding: 40px;
        }

        .contact-header {
          text-align: center;
          margin-bottom: 40px;
        }

        .contact-title {
          font-size: 32px;
          font-weight: 700;
          color: #2d3748;
          margin-bottom: 16px;
        }

        .contact-subtitle {
          font-size: 18px;
          color: #4a5568;
          line-height: 1.6;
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

        #hubspotForm {
          margin-top: 30px;
        }

        /* HubSpotフォームのスタイル調整 */
        #hubspotForm .hs-form-field label {
          color: #2d3748;
          font-weight: 500;
          margin-bottom: 8px;
        }

        #hubspotForm .hs-input {
          width: 100%;
          padding: 12px 16px;
          border: 1px solid #e2e8f0;
          border-radius: 8px;
          font-size: 16px;
          transition: border-color 0.3s ease;
        }

        #hubspotForm .hs-input:focus {
          outline: none;
          border-color: #ff8c00;
        }

        #hubspotForm .hs-button {
          background: linear-gradient(135deg, #ff8c00 0%, #ff6347 100%);
          color: white;
          padding: 14px 32px;
          border: none;
          border-radius: 50px;
          font-size: 16px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s ease;
        }

        #hubspotForm .hs-button:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 20px rgba(255, 140, 0, 0.3);
        }

        @media (max-width: 768px) {
          .contact-container {
            padding: 30px 20px;
          }

          .contact-title {
            font-size: 28px;
          }

          .contact-subtitle {
            font-size: 16px;
          }
        }
      `}</style>

      <div className="contact-container">
        <button 
          className="back-button" 
          onClick={() => navigate('/')}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M19 12H5M12 19l-7-7 7-7"/>
          </svg>
          トップに戻る
        </button>

        <div className="contact-header">
          <h1 className="contact-title">お問い合わせ</h1>
          <p className="contact-subtitle">
            QR-ious Scannerに関するご質問、ご要望、<br />
            その他お問い合わせは以下のフォームからお願いします。
          </p>
        </div>

        <div id="hubspotForm"></div>
      </div>
    </div>
  );
}

export default Contact;