import React from 'react';
import { useRegisterSW } from 'virtual:pwa-register/react';

function PWAUpdatePrompt() {
  const {
    offlineReady: [offlineReady, setOfflineReady],
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    onRegistered(r) {
      console.log('SW Registered: ' + r);
    },
    onRegisterError(error) {
      console.log('SW registration error', error);
    },
  });

  const close = () => {
    setOfflineReady(false);
    setNeedRefresh(false);
  };

  return (
    <>
      {(offlineReady || needRefresh) && (
        <div 
          style={{
            position: 'fixed',
            bottom: '20px',
            left: '20px',
            right: '20px',
            backgroundColor: 'white',
            borderRadius: '12px',
            boxShadow: '0 4px 20px rgba(0, 0, 0, 0.15)',
            padding: '20px',
            zIndex: 9999,
            maxWidth: '400px',
            margin: '0 auto',
          }}
        >
          <div style={{ marginBottom: '16px' }}>
            {offlineReady ? (
              <div>
                <h4 style={{ margin: '0 0 8px 0', color: '#2d3748' }}>
                  オフライン準備完了
                </h4>
                <p style={{ margin: 0, color: '#4a5568', fontSize: '14px' }}>
                  アプリをオフラインで使用できます。
                </p>
              </div>
            ) : (
              <div>
                <h4 style={{ margin: '0 0 8px 0', color: '#2d3748' }}>
                  アプリの更新があります
                </h4>
                <p style={{ margin: 0, color: '#4a5568', fontSize: '14px' }}>
                  新しいバージョンが利用可能です。更新して新機能をご利用ください。
                </p>
              </div>
            )}
          </div>
          
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
            <button
              onClick={close}
              style={{
                padding: '8px 20px',
                border: '1px solid #e2e8f0',
                borderRadius: '8px',
                backgroundColor: 'white',
                color: '#4a5568',
                fontSize: '14px',
                fontWeight: '500',
                cursor: 'pointer',
              }}
            >
              後で
            </button>
            {needRefresh && (
              <button
                onClick={() => updateServiceWorker(true)}
                style={{
                  padding: '8px 20px',
                  border: 'none',
                  borderRadius: '8px',
                  backgroundColor: '#ff8c00',
                  color: 'white',
                  fontSize: '14px',
                  fontWeight: '500',
                  cursor: 'pointer',
                }}
              >
                更新する
              </button>
            )}
          </div>
        </div>
      )}
    </>
  );
}

export default PWAUpdatePrompt;