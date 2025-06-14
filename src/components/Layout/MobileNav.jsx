import React from 'react'

const MobileNav = ({ activeTab, setActiveTab }) => {
  const tabs = [
    {
      id: 'scanner',
      label: 'スキャン',
      icon: (
        <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <rect x="5" y="5" width="14" height="14" rx="2"></rect>
          <path d="M5 5l4 4m-4 0l4-4m10-4l-4 4m4 0l-4-4"></path>
        </svg>
      )
    },
    {
      id: 'shared-scans',
      label: '共有スキャン',
      icon: (
        <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="12" r="1"></circle>
          <circle cx="12" cy="12" r="6"></circle>
          <circle cx="12" cy="12" r="11"></circle>
        </svg>
      )
    },
    {
      id: 'history',
      label: '履歴',
      icon: (
        <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="12" r="10"></circle>
          <path d="M12 6v6l4 2"></path>
        </svg>
      )
    },
    {
      id: 'settings',
      label: '設定',
      icon: (
        <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="12" r="3"></circle>
          <path d="M12 1v6m0 6v6m3.22-10.22l4.24-4.24m-4.24 12.5l4.24 4.24M23 12h-6m-6 0H1m3.22 3.22l-4.24 4.24m4.24-12.5l-4.24-4.24"></path>
        </svg>
      )
    }
  ]

  return (
    <nav className="mobile-nav">
      <div className="nav-items">
        {tabs.map(tab => (
          <button
            key={tab.id}
            className={`nav-button ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.icon}
            <span className="nav-label">{tab.label}</span>
          </button>
        ))}
      </div>
    </nav>
  )
}

export default MobileNav