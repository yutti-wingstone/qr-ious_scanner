import React from 'react'
import { formatNumber, formatPercentage } from '../../../utils/formatters'

const DemographicSection = ({ data }) => {
  if (!data) return null

  return (
    <div className="section-demographic">
      <div className="demographic-overview">
        <div className="age-distribution">
          <h3>年齢分布</h3>
          <AgeDistributionChart data={data.ageDistribution} />
        </div>
        
        <div className="gender-distribution">
          <h3>性別分布</h3>
          <GenderPieChart data={data.genderDistribution} />
        </div>
      </div>

      <div className="demographic-behavior">
        <h3>デモグラフィック別行動分析</h3>
        <div className="behavior-grid">
          {data.behaviorByDemographic?.map((item, index) => (
            <DemographicBehaviorCard key={index} data={item} />
          ))}
        </div>
      </div>

      <div className="demographic-preferences">
        <h3>属性別URL傾向</h3>
        <PreferencesTable data={data.urlPreferences} />
      </div>

      <div className="demographic-insights">
        <h3>デモグラフィックインサイト</h3>
        <div className="insights-list">
          {data.insights?.map((insight, index) => (
            <div key={index} className="demographic-insight">
              <span className="insight-icon">💡</span>
              <p>{insight}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

const AgeDistributionChart = ({ data }) => (
  <div className="age-chart">
    {data?.map((item, index) => (
      <div key={index} className="age-bar">
        <span className="age-label">{item.ageGroup}</span>
        <div className="bar-wrapper">
          <div 
            className="bar" 
            style={{ width: `${item.percentage}%` }}
          >
            <span className="bar-value">{formatPercentage(item.percentage / 100)}</span>
          </div>
        </div>
        <span className="age-count">{formatNumber(item.count)}人</span>
      </div>
    ))}
  </div>
)

const GenderPieChart = ({ data }) => (
  <div className="gender-chart">
    <div className="pie-chart-placeholder">
      {data?.map((item, index) => (
        <div key={index} className="gender-item">
          <span className="gender-icon">{item.gender === 'male' ? '👨' : '👩'}</span>
          <span className="gender-label">{item.label}</span>
          <span className="gender-percentage">{formatPercentage(item.percentage / 100)}</span>
        </div>
      ))}
    </div>
  </div>
)

const DemographicBehaviorCard = ({ data }) => (
  <div className="behavior-card">
    <h4>{data.segment}</h4>
    <div className="behavior-metrics">
      <div className="behavior-metric">
        <span className="metric-label">平均スキャン数</span>
        <span className="metric-value">{data.avgScans}</span>
      </div>
      <div className="behavior-metric">
        <span className="metric-label">共有率</span>
        <span className="metric-value">{formatPercentage(data.shareRate)}</span>
      </div>
      <div className="behavior-metric">
        <span className="metric-label">リピート率</span>
        <span className="metric-value">{formatPercentage(data.repeatRate)}</span>
      </div>
    </div>
  </div>
)

const PreferencesTable = ({ data }) => (
  <div className="preferences-table">
    <table>
      <thead>
        <tr>
          <th>属性</th>
          <th>人気カテゴリTOP3</th>
          <th>平均スキャン時間</th>
          <th>特徴</th>
        </tr>
      </thead>
      <tbody>
        {data?.map((row, index) => (
          <tr key={index}>
            <td>{row.segment}</td>
            <td>
              <div className="category-list">
                {row.topCategories.map((cat, idx) => (
                  <span key={idx} className="category-tag">{cat}</span>
                ))}
              </div>
            </td>
            <td>{row.avgScanTime}</td>
            <td>{row.characteristic}</td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
)

export default DemographicSection