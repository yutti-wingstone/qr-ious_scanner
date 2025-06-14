import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import logoSvg from '../../assets/logo_lp.svg';
import qrCodeSvg from '../../assets/qrcode_lp.svg';

function LandingPage({ onStartClick }) {
  const [showQRModal, setShowQRModal] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const navigate = useNavigate();
  
  useEffect(() => {
    // 同意済みの場合は自動的にスキャナーへリダイレクト
    const disclaimerAccepted = localStorage.getItem('disclaimerAccepted');
    if (disclaimerAccepted) {
      navigate('/scanner');
      return;
    }
    
    // デバイス判定
    const checkDevice = () => {
      setIsMobile(window.innerWidth <= 768);
    };
    checkDevice();
    window.addEventListener('resize', checkDevice);
    
    // クリーンアップ
    return () => window.removeEventListener('resize', checkDevice);
  }, [navigate]);
  
  // 既に同意済みのユーザーの場合のハンドル
  const handleStartClick = () => {
    const disclaimerAccepted = localStorage.getItem('disclaimerAccepted');
    if (disclaimerAccepted) {
      // 既に同意済みの場合は直接スキャナーへ
      navigate('/scanner');
    } else {
      // 未同意の場合はモーダルを表示
      onStartClick();
    }
  };
  
  return (
    <div className="landing-page">
      <style>{`
        /* リセット */
        .landing-page {
          min-height: 100vh;
          background: #f5f5f5;
          width: 100%;
          margin: 0;
          padding: 0;
          overflow-x: hidden;
        }

        /* ヘッダー */
        .landing-header {
          background: white;
          box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
          position: sticky;
          top: 0;
          z-index: 100;
          width: 100%;
          margin: 0;
          box-sizing: border-box;
        }

        .landing-header-content {
          width: 100%;
          padding: 16px 20px;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }
        
        @media (min-width: 769px) {
          .landing-header {
            position: fixed;
            left: 0;
            right: 0;
          }
          
          .landing-header-content {
            padding: 20px 80px;
            max-width: 1400px;
            margin: 0 auto;
          }
        }

        .landing-logo {
          display: flex;
          align-items: center;
          cursor: pointer;
        }
        
        .landing-logo-img {
          height: 70px;
          width: auto;
        }
        
        .header-nav {
          display: none;
        }
        
        @media (min-width: 769px) {
          .header-nav {
            display: flex;
            gap: 30px;
          }
        }
        
        .header-nav-link {
          color: #4a5568;
          text-decoration: none;
          font-size: 16px;
          font-weight: 500;
          transition: color 0.3s ease;
          cursor: pointer;
        }
        
        .header-nav-link:hover {
          color: #ff8c00;
        }

        /* ヒーローセクション */
        .hero-section {
          background: linear-gradient(135deg, #ff8c00 0%, #ff6347 100%);
          color: white !important;
          padding: 60px 20px;
          text-align: center;
          position: relative;
          overflow: hidden;
          width: 100%;
          margin: 0;
        }
        
        .hero-section * {
          color: inherit;
        }

        .hero-content {
          width: 100%;
          margin: 0;
          position: relative;
          z-index: 2;
        }

        .hero-text {
          text-align: center;
          color: white;
        }
        
        /* PC用2カラムレイアウト */
        @media (min-width: 769px) {
          .hero-section {
            padding: 100px 0;
            height: auto;
            min-height: auto;
            display: flex;
            align-items: center;
          }
          
          .hero-content {
            display: flex;
            gap: 80px;
            padding: 0 80px;
            max-width: 1400px;
            width: 100%;
            height: auto;
            margin: 0 auto;
            align-items: center;
          }
          
          .hero-text {
            flex: 1;
            padding: 0;
            display: flex;
            flex-direction: column;
            justify-content: center;
            text-align: left;
            max-width: 500px;
          }
          
          .hero-visual {
            flex: 0 0 auto;
            margin: 0;
            width: 500px;
            max-width: 100%;
            height: 450px;
            position: relative;
            background: linear-gradient(180deg, 
              rgba(255, 248, 220, 0.9) 0%, 
              rgba(255, 239, 213, 0.8) 60%,
              rgba(250, 235, 215, 0.7) 100%
            );
            border-radius: 20px;
            box-shadow: 0 20px 60px rgba(0, 0, 0, 0.2);
          }
        }

        /* QRアクセスセクション */
        .qr-access-section {
          background: linear-gradient(135deg, #fff8f0 0%, #ffeedd 100%);
          padding: 40px 20px;
          text-align: center;
        }

        .qr-access-container {
          max-width: 600px;
          margin: 0 auto;
        }

        .qr-access-section h3 {
          font-size: 24px;
          color: #2d3748;
          margin-bottom: 15px;
          font-weight: 700;
        }

        .qr-access-section p {
          font-size: 16px;
          color: #4a5568;
          margin-bottom: 30px;
          line-height: 1.6;
        }

        .qr-access-content {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 40px;
          background: white;
          padding: 30px;
          border-radius: 20px;
          box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
        }

        .qr-code-large {
          width: 150px;
          height: 150px;
          background: white;
          border-radius: 12px;
          display: block;
          border: 3px solid #ff8c00;
          box-shadow: 0 5px 20px rgba(255, 140, 0, 0.2);
          flex-shrink: 0;
          object-fit: contain;
          padding: 10px;
        }


        .qr-description {
          text-align: left;
          flex: 1;
        }

        .qr-description h4 {
          font-size: 20px;
          color: #2d3748;
          margin-bottom: 10px;
          font-weight: 600;
        }

        .qr-description p {
          font-size: 16px;
          color: #4a5568;
          margin-bottom: 15px;
          line-height: 1.6;
        }

        .qr-steps {
          list-style: none;
          padding: 0;
          margin: 0;
        }

        .qr-steps li {
          font-size: 14px;
          color: #718096;
          margin-bottom: 8px;
          position: relative;
          padding-left: 25px;
        }

        .qr-steps li::before {
          content: counter(step-counter);
          counter-increment: step-counter;
          position: absolute;
          left: 0;
          width: 18px;
          height: 18px;
          background: #ff8c00;
          color: white;
          border-radius: 50%;
          font-size: 11px;
          font-weight: bold;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .qr-steps {
          counter-reset: step-counter;
        }

        .hero-title {
          font-size: 36px;
          font-weight: 700;
          margin-bottom: 20px;
          line-height: 1.4;
          color: white !important;
        }

        .hero-subtitle {
          font-size: 18px;
          line-height: 1.8;
          margin-bottom: 40px;
          opacity: 0.95;
          color: white !important;
        }
        
        @media (min-width: 769px) {
          .hero-title {
            font-size: 52px;
            line-height: 1.2;
            margin-bottom: 24px;
          }
          
          .hero-subtitle {
            font-size: 20px;
            opacity: 0.95;
            line-height: 1.7;
            margin-bottom: 40px;
          }
          
          .hero-cta-button {
            padding: 18px 48px;
            font-size: 18px;
            margin-top: 10px;
          }
        }

        /* ヒーロー CTA ボタン */
        .hero-cta-button {
          background: white;
          color: #ff8c00;
          border: none;
          padding: 16px 40px;
          font-size: 18px;
          font-weight: 700;
          border-radius: 50px;
          cursor: pointer;
          transition: all 0.3s ease;
          margin-top: 20px;
          box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15);
        }

        .hero-cta-button:hover {
          transform: translateY(-2px);
          box-shadow: 0 12px 35px rgba(0, 0, 0, 0.2);
          background: #f8f8f8;
        }

        .hero-cta-button:active {
          transform: translateY(0);
          box-shadow: 0 5px 15px rgba(0, 0, 0, 0.15);
        }

        /* 手描き風ヒーロービジュアル（モバイル用） */
        .hero-visual {
          margin: 40px auto;
          width: 100%;
          max-width: 600px;
          height: 400px;
          position: relative;
          overflow: hidden;
          border-radius: 20px;
          background: linear-gradient(180deg, 
            rgba(255, 248, 220, 0.9) 0%, 
            rgba(255, 239, 213, 0.8) 60%,
            rgba(250, 235, 215, 0.7) 100%
          );
          backdrop-filter: blur(10px);
          box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
        }

        /* 手描き風都市景観 */
        .sketch-cityscape {
          position: absolute;
          bottom: 0;
          left: 0;
          right: 0;
          height: 35%;
          z-index: 1;
        }

        .sketch-building {
          position: absolute;
          bottom: 0;
          border-radius: 2px 2px 0 0;
          transform: rotate(var(--rotate, 0deg));
          filter: drop-shadow(2px 2px 4px rgba(0, 0, 0, 0.15));
          background: linear-gradient(180deg, rgba(200, 200, 200, 0.8), rgba(170, 170, 170, 0.9));
          border: 2px solid rgba(140, 140, 140, 0.8);
        }

        .house::before {
          content: '';
          position: absolute;
          top: -8px;
          left: -3px;
          right: -3px;
          height: 12px;
          background: linear-gradient(180deg, rgba(160, 160, 160, 0.9), rgba(140, 140, 140, 0.8));
          border-radius: 8px 8px 0 0;
          border: 2px solid rgba(120, 120, 120, 0.8);
        }

        .house::after {
          content: '';
          position: absolute;
          top: 25%;
          left: 30%;
          width: 40%;
          height: 30%;
          background: rgba(255, 255, 255, 0.6);
          border: 1px solid rgba(180, 180, 180, 0.8);
          border-radius: 2px;
        }

        .shop::before {
          content: '';
          position: absolute;
          top: 15%;
          left: 10%;
          right: 10%;
          height: 20%;
          background: rgba(180, 180, 180, 0.7);
          border: 1px solid rgba(160, 160, 160, 0.8);
          border-radius: 3px;
        }

        .shop::after {
          content: '';
          position: absolute;
          bottom: 20%;
          left: 20%;
          right: 20%;
          height: 40%;
          background-image: 
            radial-gradient(circle at 30% 30%, rgba(255, 255, 255, 0.7) 2px, transparent 2px),
            radial-gradient(circle at 70% 30%, rgba(255, 255, 255, 0.5) 2px, transparent 2px),
            radial-gradient(circle at 30% 70%, rgba(255, 255, 255, 0.6) 2px, transparent 2px),
            radial-gradient(circle at 70% 70%, rgba(255, 255, 255, 0.4) 2px, transparent 2px);
          background-size: 8px 8px;
          animation: shop-lights 3s ease-in-out infinite;
        }

        .apartment::before {
          content: '';
          position: absolute;
          top: 15%;
          left: 15%;
          right: 15%;
          height: 70%;
          background-image: 
            radial-gradient(circle at 25% 20%, rgba(255, 255, 255, 0.6) 1.5px, transparent 1.5px),
            radial-gradient(circle at 75% 20%, rgba(255, 255, 255, 0.4) 1.5px, transparent 1.5px),
            radial-gradient(circle at 25% 40%, rgba(255, 255, 255, 0.5) 1.5px, transparent 1.5px),
            radial-gradient(circle at 75% 40%, rgba(255, 255, 255, 0.3) 1.5px, transparent 1.5px),
            radial-gradient(circle at 25% 60%, rgba(255, 255, 255, 0.4) 1.5px, transparent 1.5px),
            radial-gradient(circle at 75% 60%, rgba(255, 255, 255, 0.6) 1.5px, transparent 1.5px),
            radial-gradient(circle at 25% 80%, rgba(255, 255, 255, 0.5) 1.5px, transparent 1.5px),
            radial-gradient(circle at 75% 80%, rgba(255, 255, 255, 0.3) 1.5px, transparent 1.5px);
          background-size: 10px 12px;
          animation: apartment-windows 4s ease-in-out infinite;
        }

        @keyframes shop-lights {
          0%, 100% { opacity: 0.6; }
          50% { opacity: 0.9; }
        }

        @keyframes apartment-windows {
          0%, 100% { opacity: 0.7; }
          50% { opacity: 0.9; }
        }

        .building1 { left: 3%; width: 28px; height: 60px; --rotate: 1deg; }
        .building2 { left: 13%; width: 35px; height: 70px; --rotate: -0.5deg; }
        .building3 { left: 26%; width: 32px; height: 55px; --rotate: 0.8deg; }
        .building4 { left: 39%; width: 40px; height: 85px; --rotate: -1.2deg; }
        .building5 { left: 52%; width: 30px; height: 65px; --rotate: 0.6deg; }
        .building6 { left: 66%; width: 38px; height: 75px; --rotate: -0.8deg; }
        .building7 { left: 79%; width: 33px; height: 58px; --rotate: 1.1deg; }
        .building8 { left: 89%; width: 29px; height: 68px; --rotate: -0.7deg; }

        /* 手描き風の人々 */
        .sketch-person {
          position: absolute;
          bottom: 22%;
          width: 5px;
          height: 14px;
          background: rgba(120, 120, 120, 0.8);
          border-radius: 3px;
          animation: sketch-walk 10s linear infinite;
          z-index: 2;
          transform: rotate(var(--person-rotate, 0deg));
          border: 1px solid rgba(100, 100, 100, 0.9);
        }

        .sketch-person::before {
          content: '';
          position: absolute;
          top: -4px;
          left: -1px;
          width: 7px;
          height: 5px;
          background: rgba(120, 120, 120, 0.8);
          border-radius: 50%;
          border: 1px solid rgba(100, 100, 100, 0.9);
        }

        @keyframes sketch-walk {
          0% { transform: translateX(-10px) rotate(var(--person-rotate, 0deg)); opacity: 0.3; }
          10% { opacity: 0.9; }
          90% { opacity: 0.9; }
          100% { transform: translateX(130px) rotate(var(--person-rotate, 0deg)); opacity: 0.3; }
        }

        .person1 { left: 8%; --person-rotate: 2deg; animation-delay: 0s; }
        .person2 { left: 18%; --person-rotate: -1deg; animation-delay: 2s; }
        .person3 { left: 38%; --person-rotate: 1.5deg; animation-delay: 4s; }
        .person4 { left: 58%; --person-rotate: -0.8deg; animation-delay: 6s; }
        .person5 { left: 78%; --person-rotate: 1.2deg; animation-delay: 1s; }

        /* 手描き風メインスキャナー */
        .sketch-main-scanner {
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%) rotate(-1deg);
          width: 130px;
          height: 210px;
          background: linear-gradient(145deg, #fefefe, #f5f5f5);
          border-radius: 22px;
          border: 3px solid rgba(80, 80, 80, 0.9);
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          box-shadow: 
            10px 10px 20px rgba(0, 0, 0, 0.3),
            inset 2px 2px 4px rgba(255, 255, 255, 0.8);
          z-index: 10;
          animation: sketch-main-wobble 4s ease-in-out infinite;
        }
        
        @media (min-width: 769px) and (max-width: 1024px) {
          .sketch-main-scanner {
            width: 100px;
            height: 160px;
          }
          
          .sketch-scanner-screen {
            width: 75px;
            height: 120px;
          }
          
          .sketch-qr-target {
            width: 50px;
            height: 50px;
          }
          
          .sketch-network-device {
            width: 32px;
            height: 54px;
          }
          
          .device-screen {
            width: 24px;
            height: 38px;
          }
          
          .device-qr {
            width: 18px;
            height: 18px;
          }
        }

        @keyframes sketch-main-wobble {
          0%, 100% { 
            transform: translate(-50%, -50%) rotate(-1deg) scale(1);
          }
          25% { 
            transform: translate(-50%, -50%) rotate(0.8deg) scale(1.02);
          }
          50% { 
            transform: translate(-50%, -50%) rotate(-0.5deg) scale(1.03);
          }
          75% { 
            transform: translate(-50%, -50%) rotate(1.2deg) scale(1.01);
          }
        }

        .sketch-scanner-screen {
          width: 100px;
          height: 160px;
          background: linear-gradient(145deg, #2a2a2a, #1a1a1a);
          border-radius: 12px;
          position: relative;
          overflow: hidden;
          border: 2px solid rgba(60, 60, 60, 0.9);
          transform: rotate(0.5deg);
        }

        .sketch-qr-target {
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%) rotate(-1deg);
          width: 65px;
          height: 65px;
          background: #fefefe;
          border-radius: 6px;
          border: 2px solid rgba(80, 80, 80, 0.8);
          box-shadow: inset 1px 1px 3px rgba(0, 0, 0, 0.2);
          object-fit: contain;
          padding: 5px;
        }


        .sketch-scan-beam {
          position: absolute;
          top: 0;
          left: 2px;
          right: 2px;
          height: 4px;
          background: linear-gradient(90deg, 
            transparent, 
            rgba(255, 140, 0, 0.6),
            rgba(255, 140, 0, 1),
            rgba(255, 165, 0, 1),
            rgba(255, 165, 0, 0.6),
            transparent
          );
          border-radius: 2px;
          animation: sketch-scanning 3s ease-in-out infinite;
          border: 1px solid rgba(255, 140, 0, 0.8);
        }

        @keyframes sketch-scanning {
          0% { transform: translateY(0px) rotate(-0.5deg); opacity: 0; }
          20% { opacity: 0.8; }
          80% { opacity: 0.8; }
          100% { transform: translateY(160px) rotate(0.5deg); opacity: 0; }
        }

        /* 手描き風エネルギー波 */
        .sketch-energy-wave {
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          border: 3px solid rgba(255, 140, 0, 0.6);
          border-radius: 50%;
          animation: sketch-energy-expand 5s ease-out infinite;
          z-index: 5;
          border-style: dashed;
        }

        @keyframes sketch-energy-expand {
          0% {
            width: 130px;
            height: 130px;
            opacity: 0.8;
            border-color: rgba(255, 140, 0, 0.7);
            transform: translate(-50%, -50%) rotate(0deg);
          }
          25% {
            border-color: rgba(255, 165, 0, 0.6);
            transform: translate(-50%, -50%) rotate(90deg);
          }
          50% {
            border-color: rgba(255, 192, 203, 0.5);
            transform: translate(-50%, -50%) rotate(180deg);
          }
          75% {
            border-color: rgba(255, 218, 185, 0.4);
            transform: translate(-50%, -50%) rotate(270deg);
          }
          100% {
            width: 480px;
            height: 480px;
            opacity: 0;
            border-color: rgba(255, 239, 213, 0.2);
            transform: translate(-50%, -50%) rotate(360deg);
          }
        }

        /* 手描き風ネットワーク接続 */
        .sketch-network-connection {
          position: absolute;
          height: 4px;
          background: linear-gradient(90deg, 
            rgba(255, 140, 0, 0.2),
            rgba(255, 140, 0, 0.6),
            rgba(255, 140, 0, 0.9),
            rgba(255, 165, 0, 0.9),
            rgba(255, 192, 203, 0.6),
            rgba(255, 192, 203, 0.2)
          );
          border-radius: 2px;
          animation: sketch-connection-pulse 4s ease-in-out infinite;
          z-index: 6;
          transform-origin: center center;
          border: 1px solid rgba(255, 140, 0, 0.4);
          border-style: dotted;
        }

        @keyframes sketch-connection-pulse {
          0%, 100% { 
            opacity: 0.5;
            transform: scale(1) rotateZ(var(--rotation, 0deg));
          }
          25% { 
            opacity: 0.8;
            transform: scale(1.05) rotateZ(calc(var(--rotation, 0deg) + 1deg));
          }
          50% { 
            opacity: 1;
            transform: scale(1.1) rotateZ(var(--rotation, 0deg));
          }
          75% { 
            opacity: 0.7;
            transform: scale(1.03) rotateZ(calc(var(--rotation, 0deg) - 0.5deg));
          }
        }

        /* 手描き風ネットワークデバイス */
        .sketch-network-device {
          position: absolute;
          width: 42px;
          height: 72px;
          background: linear-gradient(145deg, #fefefe, #f8f8f8);
          border-radius: 10px;
          border: 2px solid rgba(80, 80, 80, 0.9);
          display: flex;
          align-items: center;
          justify-content: center;
          animation: sketch-device-bounce 5s ease-in-out infinite;
          z-index: 8;
          box-shadow: 
            6px 6px 12px rgba(0, 0, 0, 0.2),
            inset 1px 1px 2px rgba(255, 255, 255, 0.9);
          transform: rotate(var(--device-rotate, 0deg));
        }

        .sketch-network-device::before {
          content: '';
          position: absolute;
          top: -3px;
          left: 30%;
          width: 40%;
          height: 4px;
          background: rgba(150, 150, 150, 0.6);
          border-radius: 2px;
          border: 1px solid rgba(120, 120, 120, 0.8);
        }

        @keyframes sketch-device-bounce {
          0%, 100% { 
            transform: translateY(0px) rotate(var(--device-rotate, 0deg)) scale(1);
          }
          25% { 
            transform: translateY(-6px) rotate(calc(var(--device-rotate, 0deg) + 2deg)) scale(1.03);
          }
          50% { 
            transform: translateY(-10px) rotate(var(--device-rotate, 0deg)) scale(1.05);
          }
          75% { 
            transform: translateY(-4px) rotate(calc(var(--device-rotate, 0deg) - 1deg)) scale(1.02);
          }
        }

        .device-screen {
          width: 32px;
          height: 50px;
          background: linear-gradient(145deg, #2a2a2a, #1a1a1a);
          border-radius: 6px;
          position: relative;
          overflow: hidden;
          border: 1px solid rgba(60, 60, 60, 0.9);
          transform: rotate(0.3deg);
        }

        .device-qr {
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%) rotate(-0.5deg);
          width: 24px;
          height: 24px;
          background: #fefefe;
          border-radius: 2px;
          border: 1px solid rgba(80, 80, 80, 0.6);
          animation: device-qr-glow 3s ease-in-out infinite;
          object-fit: contain;
          padding: 2px;
        }

        @keyframes device-qr-glow {
          0%, 100% { 
            opacity: 0.8;
            box-shadow: inset 0 0 2px rgba(0, 0, 0, 0.2);
          }
          50% { 
            opacity: 1;
            box-shadow: 
              inset 0 0 2px rgba(0, 0, 0, 0.2),
              0 0 4px rgba(255, 140, 0, 0.4);
          }
        }

        .device1 { top: 15%; left: 20%; --device-rotate: 2deg; animation-delay: 0s; }
        .device2 { top: 25%; right: 15%; --device-rotate: -1.5deg; animation-delay: 1s; }
        .device3 { bottom: 35%; left: 15%; --device-rotate: 1.8deg; animation-delay: 2s; }
        .device4 { bottom: 25%; right: 20%; --device-rotate: -2.2deg; animation-delay: 3s; }
        .device5 { top: 35%; left: 8%; --device-rotate: 1.3deg; animation-delay: 1.5s; }
        .device6 { top: 45%; right: 8%; --device-rotate: -1.7deg; animation-delay: 2.5s; }

        .conn1 { top: 25%; left: 30%; width: 115px; transform: rotate(23deg); --rotation: 23deg; animation-delay: 0s; }
        .conn2 { top: 35%; right: 28%; width: 98px; transform: rotate(-28deg); --rotation: -28deg; animation-delay: 1s; }
        .conn3 { bottom: 40%; left: 28%; width: 125px; transform: rotate(18deg); --rotation: 18deg; animation-delay: 2s; }
        .conn4 { bottom: 35%; right: 32%; width: 105px; transform: rotate(-23deg); --rotation: -23deg; animation-delay: 3s; }
        .conn5 { top: 42%; left: 20%; width: 88px; transform: rotate(-8deg); --rotation: -8deg; animation-delay: 1.5s; }
        .conn6 { top: 50%; right: 22%; width: 92px; transform: rotate(13deg); --rotation: 13deg; animation-delay: 2.5s; }

        /* 手描き風人物アバター */
        .sketch-network-person {
          position: absolute;
          width: 26px;
          height: 26px;
          background: linear-gradient(145deg, rgba(255, 255, 255, 0.95), rgba(240, 240, 240, 0.9));
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 12px;
          animation: sketch-person-wiggle 7s ease-in-out infinite;
          z-index: 9;
          border: 3px solid rgba(255, 140, 0, 0.7);
          box-shadow: 
            4px 4px 8px rgba(0, 0, 0, 0.2),
            inset 1px 1px 2px rgba(255, 255, 255, 1);
          transform: rotate(var(--person-rotate, 0deg));
          border-style: dashed;
        }

        @keyframes sketch-person-wiggle {
          0%, 100% { 
            transform: scale(1) rotate(var(--person-rotate, 0deg));
          }
          20% { 
            transform: scale(1.08) rotate(calc(var(--person-rotate, 0deg) + 5deg));
          }
          40% { 
            transform: scale(1.12) rotate(calc(var(--person-rotate, 0deg) - 3deg));
          }
          60% { 
            transform: scale(1.05) rotate(calc(var(--person-rotate, 0deg) + 7deg));
          }
          80% { 
            transform: scale(1.1) rotate(calc(var(--person-rotate, 0deg) - 2deg));
          }
        }

        .person1 { top: 12%; left: 25%; --person-rotate: 3deg; animation-delay: 0s; }
        .person2 { top: 20%; right: 18%; --person-rotate: -2deg; animation-delay: 2s; }
        .person3 { bottom: 38%; left: 22%; --person-rotate: 4deg; animation-delay: 4s; }
        .person4 { bottom: 30%; right: 25%; --person-rotate: -1.5deg; animation-delay: 1s; }
        .person5 { top: 38%; left: 12%; --person-rotate: 2.5deg; animation-delay: 3s; }
        .person6 { top: 48%; right: 12%; --person-rotate: -3deg; animation-delay: 5s; }

        /* 手描き風データパーティクル */
        .sketch-data-particle {
          position: absolute;
          width: 8px;
          height: 8px;
          background: radial-gradient(circle, rgba(255, 165, 0, 1), rgba(255, 192, 203, 0.6));
          border-radius: 50%;
          animation: sketch-particle-dance 6s ease-in-out infinite;
          z-index: 7;
          border: 2px solid rgba(255, 140, 0, 0.8);
          transform: rotate(var(--particle-rotate, 0deg));
        }

        @keyframes sketch-particle-dance {
          0%, 100% { 
            transform: scale(0.6) translateY(0px) rotate(var(--particle-rotate, 0deg));
            opacity: 0.4;
          }
          25% {
            transform: scale(1.4) translateY(-15px) rotate(calc(var(--particle-rotate, 0deg) + 90deg));
            opacity: 1;
          }
          50% {
            transform: scale(1.1) translateY(-8px) rotate(calc(var(--particle-rotate, 0deg) + 180deg));
            opacity: 0.9;
          }
          75% {
            transform: scale(1.3) translateY(-12px) rotate(calc(var(--particle-rotate, 0deg) + 270deg));
            opacity: 0.7;
          }
        }

        .particle1 { top: 20%; left: 35%; --particle-rotate: 15deg; animation-delay: 0s; }
        .particle2 { top: 30%; right: 30%; --particle-rotate: -20deg; animation-delay: 1s; }
        .particle3 { bottom: 45%; left: 32%; --particle-rotate: 25deg; animation-delay: 2s; }
        .particle4 { bottom: 38%; right: 35%; --particle-rotate: -15deg; animation-delay: 3s; }
        .particle5 { top: 45%; left: 25%; --particle-rotate: 30deg; animation-delay: 4s; }
        .particle6 { top: 55%; right: 28%; --particle-rotate: -25deg; animation-delay: 0.5s; }

        /* 特徴セクション */
        .features-section {
          padding: 80px 20px;
          background: white;
          width: 100%;
        }

        .features-container {
          max-width: 1000px;
          margin: 0 auto;
        }

        .section-title {
          font-size: 32px;
          text-align: center;
          margin-bottom: 50px;
          color: #2d3748;
          font-weight: 700;
        }

        .features-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
          gap: 30px;
        }

        .feature-card {
          background: #f8f9fa;
          padding: 40px 30px;
          border-radius: 15px;
          text-align: center;
          transition: transform 0.3s ease, box-shadow 0.3s ease;
        }

        .feature-card:hover {
          transform: translateY(-5px);
          box-shadow: 0 10px 30px rgba(255, 140, 0, 0.15);
        }

        .feature-icon {
          font-size: 48px;
          margin-bottom: 20px;
        }

        .feature-card h4 {
          font-size: 22px;
          margin-bottom: 15px;
          color: #2d3748;
        }

        .feature-card p {
          font-size: 16px;
          color: #4a5568;
          line-height: 1.6;
        }

        /* 無料セクション */
        .free-section {
          background: #fff8f0;
          padding: 60px 20px;
        }

        .free-container {
          max-width: 800px;
          margin: 0 auto;
        }
        
        /* 安心安全セクション */
        .safety-section {
          background: white;
          padding: 80px 20px;
        }
        
        .safety-container {
          max-width: 1000px;
          margin: 0 auto;
        }
        
        .safety-content {
          margin-top: 40px;
        }
        
        .safety-features {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
          gap: 40px;
          margin-bottom: 40px;
        }
        
        .safety-feature {
          text-align: center;
        }
        
        .safety-icon {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 80px;
          height: 80px;
          background: #fff8f0;
          border-radius: 50%;
          margin-bottom: 20px;
        }
        
        .safety-feature h4 {
          font-size: 24px;
          font-weight: 700;
          color: #2d3748;
          margin-bottom: 15px;
        }
        
        .safety-feature p {
          font-size: 16px;
          color: #4a5568;
          line-height: 1.6;
          max-width: 400px;
          margin: 0 auto;
        }
        
        .safety-notice {
          background: #f8f9fa;
          border: 1px solid #e9ecef;
          border-radius: 12px;
          padding: 20px;
          display: flex;
          gap: 15px;
          align-items: flex-start;
          max-width: 800px;
          margin: 0 auto;
        }
        
        .notice-icon {
          font-size: 24px;
          flex-shrink: 0;
        }
        
        .notice-content {
          flex: 1;
        }
        
        .notice-title {
          font-weight: 600;
          color: #2d3748;
          margin-bottom: 8px;
        }
        
        .notice-content p {
          font-size: 14px;
          color: #718096;
          line-height: 1.6;
          margin: 0;
        }

        .free-items {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
          gap: 30px;
        }

        .free-item {
          display: flex;
          align-items: center;
          gap: 20px;
          background: white;
          padding: 30px;
          border-radius: 15px;
          box-shadow: 0 5px 15px rgba(0, 0, 0, 0.08);
        }

        .free-icon {
          font-size: 48px;
          flex-shrink: 0;
        }

        .free-text h4 {
          font-size: 24px;
          margin-bottom: 8px;
          color: #2d3748;
        }

        .free-text p {
          font-size: 16px;
          color: #4a5568;
          margin: 0;
        }

        /* CTA セクション */
        .cta-section {
          padding: 80px 20px;
          text-align: center;
          background: white;
        }

        .cta-button {
          background: linear-gradient(135deg, #ff8c00 0%, #ff6347 100%);
          color: white;
          border: none;
          padding: 20px 60px;
          font-size: 20px;
          font-weight: 700;
          border-radius: 50px;
          cursor: pointer;
          transition: all 0.3s ease;
          box-shadow: 0 10px 30px rgba(255, 140, 0, 0.3);
        }

        .cta-button:hover {
          transform: translateY(-3px);
          box-shadow: 0 15px 40px rgba(255, 140, 0, 0.4);
        }

        .cta-button:active {
          transform: translateY(-1px);
        }
        
        .cta-button.pc-cta {
          cursor: pointer;
        }

        /* フッター */
        .landing-footer {
          background: #1a202c;
          color: white;
          padding: 40px 20px;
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

        /* タブレット向けレスポンシブ対応 */
        @media (min-width: 769px) and (max-width: 1024px) {
          .landing-page {
            width: 100%;
            margin: 0;
          }
          
          .landing-header-content {
            padding: 20px 40px;
          }
          
          .hero-section {
            padding: 80px 40px;
          }
          
          .hero-content {
            gap: 40px;
            padding: 0 40px;
          }
          
          .hero-text {
            max-width: 400px;
          }
          
          .hero-title {
            font-size: 36px;
            margin-bottom: 20px;
          }
          
          .hero-subtitle {
            font-size: 18px;
            line-height: 1.7;
            margin-bottom: 30px;
          }
          
          .hero-visual {
            width: 350px;
            height: 350px;
          }
          
          .features-section {
            padding: 60px 40px;
          }
          
          .features-grid {
            grid-template-columns: repeat(2, 1fr);
            gap: 25px;
          }
          
          .qr-access-section {
            padding: 50px 40px;
          }
          
          .qr-access-content {
            flex-direction: column;
            align-items: center;
            text-align: center;
          }
          
          .qr-description {
            text-align: center;
          }
          
          .safety-section {
            padding: 60px 40px;
          }
          
          .safety-features {
            grid-template-columns: 1fr;
            gap: 30px;
          }
          
          .free-items {
            grid-template-columns: repeat(2, 1fr);
          }
        }

        /* PC向けレスポンシブ対応 */
        @media (min-width: 1025px) {
          .landing-page {
            width: 100%;
            margin: 0;
          }
          
          .hero-title {
            font-size: 48px;
            margin-bottom: 24px;
          }
          
          .hero-subtitle {
            font-size: 20px;
            line-height: 1.8;
            margin-bottom: 40px;
          }
          
          .hero-cta-button {
            margin-top: 0;
          }
          
          .hero-visual {
            max-width: 600px;
            height: 500px;
          }
          
          .features-section {
            padding: 100px 40px;
          }
          
          .features-grid {
            max-width: 1200px;
            margin: 0 auto;
          }
          
          .qr-access-section {
            padding: 60px 40px;
          }
          
          .qr-access-content {
            max-width: 800px;
            margin: 0 auto;
          }
          
          .safety-section {
            padding: 100px 40px;
          }
        }
        
        @media (max-width: 768px) {
          .qr-access-section {
            display: none;
          }
          
          .qr-access-content {
            flex-direction: column;
            gap: 20px;
            padding: 20px;
          }
          
          .qr-description {
            text-align: center;
          }
          
          .hero-content {
            flex-direction: column;
            padding: 0 20px;
          }
          
          .hero-title {
            font-size: 28px;
          }
          
          .hero-subtitle {
            font-size: 16px;
          }
          
          .hero-visual {
            width: 100%;
            height: 300px;
          }
          
          .qr-access-section h3 {
            font-size: 20px;
          }
          
          .qr-code-large {
            width: 120px;
            height: 120px;
          }
          
          .section-title {
            font-size: 28px;
            margin-bottom: 40px;
          }
          
          .features-grid {
            gap: 20px;
          }
          
          .feature-card {
            padding: 30px 20px;
          }
          
          .feature-icon {
            font-size: 40px;
          }
          
          .feature-card h4 {
            font-size: 20px;
          }
          
          .free-items {
            gap: 20px;
          }
          
          .free-item {
            padding: 20px;
          }
          
          .free-icon {
            font-size: 36px;
          }
          
          .free-text h4 {
            font-size: 20px;
          }
          
          .cta-button {
            padding: 16px 40px;
            font-size: 18px;
          }
          
          .footer-links {
            gap: 20px;
          }
        }

        @media (max-width: 480px) {
          .free-items {
            grid-template-columns: 1fr;
          }
          .landing-logo h1 {
            font-size: 20px;
          }
          
          .hero-section {
            padding: 40px 20px;
          }
          
          .hero-title {
            font-size: 24px;
            margin-bottom: 16px;
          }
          
          .hero-subtitle {
            font-size: 14px;
            margin-bottom: 30px;
          }
          
          .hero-cta-button {
            width: 100%;
            max-width: 280px;
            padding: 14px 30px;
            font-size: 16px;
          }
          
          .hero-visual {
            height: 250px;
          }
          
          .features-section,
          .cta-section {
            padding: 60px 20px;
          }
          
          .free-section {
            padding: 40px 20px;
          }
          
          .safety-section {
            padding: 60px 20px;
          }
          
          .safety-features {
            gap: 30px;
          }
          
          .safety-feature h4 {
            font-size: 20px;
          }
          
          .safety-feature p {
            font-size: 14px;
          }
          
          .section-title {
            font-size: 24px;
          }
          
          .feature-card h4 {
            font-size: 18px;
          }
          
          .feature-card p {
            font-size: 14px;
          }
          
          .free-text h4 {
            font-size: 18px;
          }
          
          .free-text p {
            font-size: 14px;
          }
          
          .cta-button {
            width: 100%;
            max-width: 300px;
          }
        }
        
        /* QRコードモーダル */
        .qr-modal-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0, 0, 0, 0.8);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
          padding: 20px;
          animation: fadeIn 0.3s ease;
        }
        
        @keyframes fadeIn {
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
          }
        }
        
        .qr-modal-content {
          background: white;
          border-radius: 20px;
          padding: 40px;
          max-width: 500px;
          width: 100%;
          text-align: center;
          position: relative;
          animation: slideUp 0.3s ease;
        }
        
        @keyframes slideUp {
          from {
            transform: translateY(20px);
            opacity: 0;
          }
          to {
            transform: translateY(0);
            opacity: 1;
          }
        }
        
        .qr-modal-close {
          position: absolute;
          top: 20px;
          right: 20px;
          background: none;
          border: none;
          font-size: 28px;
          color: #999;
          cursor: pointer;
          padding: 0;
          width: 40px;
          height: 40px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 50%;
          transition: all 0.3s ease;
        }
        
        .qr-modal-close:hover {
          background: #f5f5f5;
          color: #333;
        }
        
        .qr-modal-title {
          font-size: 28px;
          font-weight: 700;
          color: #333;
          margin-bottom: 20px;
        }
        
        .qr-modal-description {
          font-size: 16px;
          color: #666;
          margin-bottom: 30px;
          line-height: 1.6;
        }
        
        .qr-modal-image {
          width: 250px;
          height: 250px;
          margin: 0 auto 30px;
          background: white;
          border: 3px solid #ff8c00;
          border-radius: 20px;
          display: block;
          box-shadow: 0 10px 30px rgba(255, 140, 0, 0.2);
          object-fit: contain;
          padding: 15px;
        }
        
        
        .qr-modal-steps {
          text-align: left;
          background: #f8f9fa;
          border-radius: 12px;
          padding: 20px;
        }
        
        .qr-modal-steps ol {
          margin: 0;
          padding-left: 20px;
        }
        
        .qr-modal-steps li {
          font-size: 14px;
          color: #666;
          margin-bottom: 8px;
          line-height: 1.5;
        }
        
        .qr-modal-steps li:last-child {
          margin-bottom: 0;
        }
      `}</style>

      {/* ヘッダー */}
      <header className="landing-header">
        <div className="landing-header-content">
          <div 
            className="landing-logo"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          >
            <img src={logoSvg} alt="QR-ious Scanner" className="landing-logo-img" />
          </div>
          <nav className="header-nav">
            <a 
              href="https://www.growthgrowth.jp/" 
              className="header-nav-link" 
              target="_blank" 
              rel="noopener noreferrer"
            >
              会社概要
            </a>
            <a 
              href="/contact" 
              className="header-nav-link"
            >
              お問い合わせ
            </a>
          </nav>
        </div>
      </header>

      {/* キービジュアル */}
      <section className="hero-section">
        <div className="hero-content">
          <div className="hero-text">
            <h2 className="hero-title">
              スキャンでつながる<br />
              新しいコミュニケーション
            </h2>
            <p className="hero-subtitle">
              あなたがスキャンしたQRコードが、誰かの新しい発見につながる！<br />
              みんなのスキャンが集まって、思いがけない出会いや体験が生まれます。
            </p>
            <button className="hero-cta-button" onClick={() => {
              if (isMobile) {
                handleStartClick();
              } else {
                setShowQRModal(true);
              }
            }}>
              早速使ってみる
            </button>
          </div>
          
          <div className="hero-visual">
            {/* 手描き風都市景観 */}
            <div className="sketch-cityscape">
              <div className="sketch-building building1 house"></div>
              <div className="sketch-building building2 shop"></div>
              <div className="sketch-building building3 house"></div>
              <div className="sketch-building building4 apartment"></div>
              <div className="sketch-building building5 shop"></div>
              <div className="sketch-building building6 apartment"></div>
              <div className="sketch-building building7 house"></div>
              <div className="sketch-building building8 shop"></div>
            </div>
            
            {/* 手描き風の人々 */}
            <div className="sketch-person person1"></div>
            <div className="sketch-person person2"></div>
            <div className="sketch-person person3"></div>
            <div className="sketch-person person4"></div>
            <div className="sketch-person person5"></div>

            {/* 手描き風エネルギー波 */}
            <div className="sketch-energy-wave" style={{animationDelay: '0s'}}></div>
            <div className="sketch-energy-wave" style={{animationDelay: '1.5s'}}></div>
            <div className="sketch-energy-wave" style={{animationDelay: '3s'}}></div>

            {/* 手描き風ネットワーク接続線 */}
            <div className="sketch-network-connection conn1"></div>
            <div className="sketch-network-connection conn2"></div>
            <div className="sketch-network-connection conn3"></div>
            <div className="sketch-network-connection conn4"></div>
            <div className="sketch-network-connection conn5"></div>
            <div className="sketch-network-connection conn6"></div>

            {/* 手描き風ネットワークデバイス */}
            <div className="sketch-network-device device1">
              <div className="device-screen">
                <img src={qrCodeSvg} alt="QR Code" className="device-qr" />
              </div>
            </div>
            <div className="sketch-network-device device2">
              <div className="device-screen">
                <img src={qrCodeSvg} alt="QR Code" className="device-qr" />
              </div>
            </div>
            <div className="sketch-network-device device3">
              <div className="device-screen">
                <img src={qrCodeSvg} alt="QR Code" className="device-qr" />
              </div>
            </div>
            <div className="sketch-network-device device4">
              <div className="device-screen">
                <img src={qrCodeSvg} alt="QR Code" className="device-qr" />
              </div>
            </div>
            <div className="sketch-network-device device5">
              <div className="device-screen">
                <img src={qrCodeSvg} alt="QR Code" className="device-qr" />
              </div>
            </div>
            <div className="sketch-network-device device6">
              <div className="device-screen">
                <img src={qrCodeSvg} alt="QR Code" className="device-qr" />
              </div>
            </div>

            {/* 手描き風人物アバター */}
            <div className="sketch-network-person person1">👤</div>
            <div className="sketch-network-person person2">👤</div>
            <div className="sketch-network-person person3">👤</div>
            <div className="sketch-network-person person4">👤</div>
            <div className="sketch-network-person person5">👤</div>
            <div className="sketch-network-person person6">👤</div>

            {/* 手描き風データパーティクル */}
            <div className="sketch-data-particle particle1"></div>
            <div className="sketch-data-particle particle2"></div>
            <div className="sketch-data-particle particle3"></div>
            <div className="sketch-data-particle particle4"></div>
            <div className="sketch-data-particle particle5"></div>
            <div className="sketch-data-particle particle6"></div>

            {/* 手描き風メインスキャナー */}
            <div className="sketch-main-scanner">
              <div className="sketch-scanner-screen">
                <img src={qrCodeSvg} alt="QR Code" className="sketch-qr-target" />
                <div className="sketch-scan-beam"></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* QRアクセスセクション */}
      <section className="qr-access-section">
        <div className="qr-access-container">
          <h3>スマートフォンで今すぐ体験</h3>
          <p>PCで見ているあなたも、QRコードを読み取ってスマホで体験してみましょう</p>
          <div className="qr-access-content">
            <img src={qrCodeSvg} alt="QR Code" className="qr-code-large" />
            <div className="qr-description">
              <h4>簡単3ステップ</h4>
              <p>スマートフォンでQRコードを読み取るだけで、すぐに使い始められます。</p>
              <ol className="qr-steps">
                <li>スマホのカメラでQRコードを読み取り</li>
                <li>ブラウザで自動的にページが開きます</li>
                <li>すぐにQRスキャン体験をスタート！</li>
              </ol>
            </div>
          </div>
        </div>
      </section>

      {/* サービスの特徴 */}
      <section className="features-section">
        <div className="features-container">
          <h3 className="section-title">サービスの特徴</h3>
          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon">📱</div>
              <h4>インストール不要</h4>
              <p>アプリのダウンロード不要。ブラウザですぐに使える高速QRコードスキャナーです</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">📋</div>
              <h4>通常のスキャナーとしても便利</h4>
              <p>スキャン履歴の自動保存で、過去にアクセスしたQRコードを簡単に再利用できます</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">🔍</div>
              <h4>トレンドを発見</h4>
              <p>話題のQRコードや人気のコンテンツが分かります</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">📍</div>
              <h4>位置情報で発見</h4>
              <p>近くでスキャンされたQRコードを発見できます</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">👥</div>
              <h4>属性でつながる</h4>
              <p>同じ属性の人がスキャンしたQRコードが見つかります</p>
            </div>
          </div>
        </div>
      </section>

      {/* 登録不要・インストール不要・高速スキャン・完全無料 */}
      <section className="free-section">
        <div className="free-container">
          <div className="free-items">
            <div className="free-item">
              <div className="free-icon">✅</div>
              <div className="free-text">
                <h4>登録不要</h4>
                <p>面倒な会員登録は必要ありません</p>
              </div>
            </div>
            <div className="free-item">
              <div className="free-icon">📱</div>
              <div className="free-text">
                <h4>インストール不要</h4>
                <p>アプリのダウンロードも不要で、すぐに使えます</p>
              </div>
            </div>
            <div className="free-item">
              <div className="free-icon">⚡</div>
              <div className="free-text">
                <h4>高速スキャン</h4>
                <p>瞬時にQRコードを読み取り、スムーズな体験を提供</p>
              </div>
            </div>
            <div className="free-item">
              <div className="free-icon">🎉</div>
              <div className="free-text">
                <h4>完全無料</h4>
                <p>すべての機能を無料でご利用いただけます</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 安心安全なスキャン体験 */}
      <section className="safety-section">
        <div className="safety-container">
          <h3 className="section-title">安心安全なスキャン体験</h3>
          <div className="safety-content">
            <div className="safety-features">
              <div className="safety-feature">
                <div className="safety-icon">
                  <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#ff8c00" strokeWidth="2">
                    <path d="M12 2L2 7v10c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V7l-10-5z"/>
                    <path d="M9 12l2 2 4-4"/>
                  </svg>
                </div>
                <h4>危険なサイトを自動判別</h4>
                <p>スキャンしたQRコードの移動先が危険なサイトの場合、自動的にアラートを表示します。フィッシングサイトやマルウェアサイトへのアクセスを未然に防ぎます。</p>
              </div>
              <div className="safety-feature">
                <div className="safety-icon">
                  <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#ff8c00" strokeWidth="2">
                    <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>
                  </svg>
                </div>
                <h4>リダイレクト先も徹底チェック</h4>
                <p>短縮URLやリダイレクトを使った偽装も見逃しません。最終的な移動先まで追跡してチェックするため、巧妙な手口でも安心してスキャンできます。</p>
              </div>
            </div>
            <div className="safety-notice">
              <div className="notice-icon">ℹ️</div>
              <div className="notice-content">
                <p className="notice-title">セキュリティチェックについて</p>
                <p>本サービスはGoogle Safe Browsing APIを使用して危険なサイトを検出しています。このチェックは定期的に更新される脅威データベースに基づいていますが、すべての危険を検出できるわけではありません。最終的なアクセスの判断は自己責任でお願いします。</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="cta-section">
        <button className={`cta-button ${!isMobile ? 'pc-cta' : ''}`} onClick={() => {
          if (isMobile) {
            handleStartClick();
          } else {
            setShowQRModal(true);
          }
        }}>
          早速使ってみる
        </button>
      </section>

      {/* フッター */}
      <footer className="landing-footer">
        <div className="footer-content">
          <div className="footer-links">
            <a href="https://www.growthgrowth.jp/" target="_blank" rel="noopener noreferrer">会社概要</a>
            <a href="/terms-of-service">利用規約</a>
            <a href="/privacy-policy">プライバシーポリシー</a>
            <a href="/contact">お問い合わせ</a>
          </div>
          <div className="footer-copyright">
            <p>© 2024 QR-ious Scanner. All rights reserved.</p>
          </div>
        </div>
      </footer>
      
      {/* QRコードモーダル */}
      {showQRModal && (
        <div className="qr-modal-overlay" onClick={() => setShowQRModal(false)}>
          <div className="qr-modal-content" onClick={(e) => e.stopPropagation()}>
            <button className="qr-modal-close" onClick={() => setShowQRModal(false)}>
              ×
            </button>
            <h3 className="qr-modal-title">スマートフォンでアクセス</h3>
            <p className="qr-modal-description">
              QRコードをスマートフォンで読み取って、<br />
              今すぐQR-ious Scannerを始めましょう！
            </p>
            <img src={qrCodeSvg} alt="QR Code" className="qr-modal-image" />
            <div className="qr-modal-steps">
              <ol>
                <li>スマートフォンのカメラを起動</li>
                <li>上記のQRコードを読み取り</li>
                <li>ブラウザで自動的にページが開きます</li>
              </ol>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default LandingPage;