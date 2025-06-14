import React from 'react'
import { useNavigate } from 'react-router-dom'
import logoSvg from '../../assets/logo.svg'

const Header = ({ showFilterButton, onFilterClick, selectedFilter }) => {
  const navigate = useNavigate()
  
  return (
    <header className="header">
      <div className="header-content">
        <div className="header-left">
          <img 
            src={logoSvg} 
            alt="QR-ious Scanner" 
            className="header-logo" 
            onClick={() => navigate('/')}
            style={{ cursor: 'pointer' }}
          />
        </div>
        {showFilterButton && (
          <button 
            className="header-filter-button"
            onClick={onFilterClick}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="4" y1="6" x2="20" y2="6"></line>
              <line x1="4" y1="12" x2="20" y2="12"></line>
              <line x1="4" y1="18" x2="20" y2="18"></line>
              <circle cx="12" cy="6" r="2" fill="currentColor"></circle>
              <circle cx="8" cy="12" r="2" fill="currentColor"></circle>
              <circle cx="16" cy="18" r="2" fill="currentColor"></circle>
            </svg>
            {selectedFilter && <span className="filter-badge">{selectedFilter}+</span>}
          </button>
        )}
      </div>
    </header>
  )
}

export default Header