import React from 'react'
import Header from './Header'
import Footer from './Footer'

const AuthLayout = ({ children, title }) => {
  return (
    <div className="auth-layout">
      <Header />
      
      <main className="auth-main">
        <div className="auth-container">
          {title && (
            <div className="auth-title">
              <h1>{title}</h1>
            </div>
          )}
          {children}
        </div>
      </main>
      
      <Footer />
    </div>
  )
}

export default AuthLayout