import React, { useState } from 'react'
import { initializeStatistics } from '../../services/firebase'

function StatsInitializer() {
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState(null)

  const handleInitialize = async () => {
    setLoading(true)
    setError(null)
    setResult(null)
    
    try {
      const stats = await initializeStatistics()
      setResult(stats)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  // Only show in development mode
  if (import.meta.env.PROD) {
    return null
  }

  return (
    <div style={{ 
      position: 'fixed', 
      bottom: 20, 
      right: 20, 
      padding: '10px', 
      background: '#f0f0f0', 
      borderRadius: '8px',
      boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
      fontSize: '12px',
      maxWidth: '300px'
    }}>
      <h4 style={{ margin: '0 0 10px 0' }}>Statistics Initializer (Dev Only)</h4>
      
      <button 
        onClick={handleInitialize}
        disabled={loading}
        style={{
          padding: '6px 12px',
          background: loading ? '#ccc' : '#007bff',
          color: 'white',
          border: 'none',
          borderRadius: '4px',
          cursor: loading ? 'not-allowed' : 'pointer'
        }}
      >
        {loading ? 'Initializing...' : 'Initialize Stats'}
      </button>
      
      {result && (
        <div style={{ marginTop: '10px', color: 'green' }}>
          <strong>Success!</strong>
          <pre style={{ fontSize: '10px', margin: '5px 0' }}>
            {JSON.stringify(result.stats, null, 2)}
          </pre>
        </div>
      )}
      
      {error && (
        <div style={{ marginTop: '10px', color: 'red' }}>
          <strong>Error:</strong> {error}
        </div>
      )}
    </div>
  )
}

export default StatsInitializer