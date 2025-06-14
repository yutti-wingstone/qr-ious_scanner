import React from 'react';
import { Link } from 'react-router-dom';

function Footer() {
  return (
    <footer className="landing-footer">
      <style>{`
        .landing-footer {
          background: #1a202c;
          color: white;
          padding: 40px 20px;
          margin-top: 80px;
          width: 100%;
          box-sizing: border-box;
          overflow: hidden;
        }

        .footer-content {
          max-width: 1000px;
          margin: 0 auto;
          text-align: center;
        }

        .footer-links {
          display: flex;
          justify-content: center;
          gap: 30px;
          margin-bottom: 20px;
          flex-wrap: wrap;
        }

        .footer-links a {
          color: #cbd5e0;
          text-decoration: none;
          font-size: 14px;
          transition: color 0.3s ease;
        }

        .footer-links a:hover {
          color: white;
        }

        .footer-copyright {
          font-size: 14px;
          color: #718096;
        }
      `}</style>
      
      <div className="footer-content">
        <div className="footer-links">
          <a href="https://www.growthgrowth.jp/" target="_blank" rel="noopener noreferrer">会社概要</a>
          <Link to="/">トップページ</Link>
          <Link to="/terms-of-service">利用規約</Link>
          <Link to="/privacy-policy">プライバシーポリシー</Link>
          <Link to="/contact">お問い合わせ</Link>
        </div>
        <div className="footer-copyright">
          <p>© 2024 QR-ious Scanner. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;