import React from 'react';
import packageJson from '../../package.json';

function VersionInfo() {
  return (
    <div style={{
      position: 'fixed',
      bottom: '10px',
      right: '10px',
      fontSize: '12px',
      color: '#999',
      opacity: 0.5,
      userSelect: 'none',
      pointerEvents: 'none',
      zIndex: 1000
    }}>
      v{packageJson.version}
    </div>
  );
}

export default VersionInfo;