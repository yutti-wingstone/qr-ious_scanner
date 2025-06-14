import React from 'react'
import { formatNumber, formatPercentage } from '../../../utils/formatters'

const GrowthSection = ({ data }) => {
  if (!data) return null

  return (
    <div className="section-growth">
      <div className="growth-overview">
        <h3>成長指標サマリー</h3>
        <div className="growth-metrics">
          <GrowthMetric
            label="日次成長率"
            value={data.dailyGrowthRate}
            trend={data.dailyTrend}
          />
          <GrowthMetric
            label="週次成長率"
            value={data.weeklyGrowthRate}
            trend={data.weeklyTrend}
          />
          <GrowthMetric
            label="月次成長率"
            value={data.monthlyGrowthRate}
            trend={data.monthlyTrend}
          />
          <GrowthMetric
            label="年間成長率"
            value={data.yearlyGrowthRate}
            trend={data.yearlyTrend}
          />
        </div>
      </div>

      <div className="acquisition-funnel">
        <h3>ユーザー獲得ファネル</h3>
        <FunnelChart data={data.acquisitionFunnel} />
      </div>

      <div className="cohort-analysis">
        <h3>コホート分析</h3>
        <CohortTable data={data.cohortData} />
      </div>

      <div className="growth-drivers">
        <h3>成長ドライバー分析</h3>
        <div className="drivers-grid">
          {data.growthDrivers?.map((driver, index) => (
            <DriverCard key={index} data={driver} />
          ))}
        </div>
      </div>

      <div className="growth-forecast">
        <h3>成長予測</h3>
        <ForecastChart data={data.forecast} />
      </div>

      <div className="milestone-tracking">
        <h3>マイルストーン達成状況</h3>
        <MilestoneList milestones={data.milestones} />
      </div>
    </div>
  )
}

const GrowthMetric = ({ label, value, trend }) => (
  <div className="growth-metric">
    <span className="growth-label">{label}</span>
    <div className="growth-value">
      <span className={`value ${value >= 0 ? 'positive' : 'negative'}`}>
        {value >= 0 ? '+' : ''}{value}%
      </span>
      <span className="trend-icon">
        {trend === 'up' ? '📈' : trend === 'down' ? '📉' : '➡️'}
      </span>
    </div>
  </div>
)

const FunnelChart = ({ data }) => (
  <div className="funnel-chart">
    {data?.map((stage, index) => (
      <div key={index} className="funnel-stage">
        <div className="stage-header">
          <span className="stage-name">{stage.name}</span>
          <span className="stage-count">{formatNumber(stage.count)}</span>
        </div>
        <div className="funnel-bar-wrapper">
          <div 
            className="funnel-bar"
            style={{ width: `${stage.percentage}%` }}
          />
        </div>
        {index < data.length - 1 && (
          <div className="conversion-rate">
            転換率: {formatPercentage(stage.conversionRate)}
          </div>
        )}
      </div>
    ))}
  </div>
)

const CohortTable = ({ data }) => (
  <div className="cohort-table-wrapper">
    <table className="cohort-table">
      <thead>
        <tr>
          <th>コホート</th>
          <th>サイズ</th>
          <th>Day 1</th>
          <th>Day 7</th>
          <th>Day 30</th>
          <th>Day 90</th>
        </tr>
      </thead>
      <tbody>
        {data?.cohorts?.map((cohort, index) => (
          <tr key={index}>
            <td>{cohort.name}</td>
            <td>{formatNumber(cohort.size)}</td>
            <td className={getCohortCellClass(cohort.day1)}>
              {formatPercentage(cohort.day1)}
            </td>
            <td className={getCohortCellClass(cohort.day7)}>
              {formatPercentage(cohort.day7)}
            </td>
            <td className={getCohortCellClass(cohort.day30)}>
              {formatPercentage(cohort.day30)}
            </td>
            <td className={getCohortCellClass(cohort.day90)}>
              {formatPercentage(cohort.day90)}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
)

const getCohortCellClass = (value) => {
  if (value >= 0.5) return 'retention-high'
  if (value >= 0.3) return 'retention-medium'
  return 'retention-low'
}

const DriverCard = ({ data }) => (
  <div className="driver-card">
    <div className="driver-header">
      <span className="driver-icon">{data.icon}</span>
      <h4>{data.name}</h4>
    </div>
    <div className="driver-impact">
      <span className="impact-label">影響度</span>
      <span className="impact-value">{data.impact}%</span>
    </div>
    <div className="driver-description">{data.description}</div>
    <div className="driver-actions">
      <h5>推奨アクション</h5>
      <ul>
        {data.actions?.map((action, index) => (
          <li key={index}>{action}</li>
        ))}
      </ul>
    </div>
  </div>
)

const ForecastChart = ({ data }) => (
  <div className="forecast-chart">
    <div className="forecast-metrics">
      <div className="forecast-metric">
        <span className="metric-period">3ヶ月後</span>
        <span className="metric-value">{formatNumber(data.month3)}</span>
        <span className="metric-confidence">信頼度: {data.confidence3}%</span>
      </div>
      <div className="forecast-metric">
        <span className="metric-period">6ヶ月後</span>
        <span className="metric-value">{formatNumber(data.month6)}</span>
        <span className="metric-confidence">信頼度: {data.confidence6}%</span>
      </div>
      <div className="forecast-metric">
        <span className="metric-period">1年後</span>
        <span className="metric-value">{formatNumber(data.year1)}</span>
        <span className="metric-confidence">信頼度: {data.confidence12}%</span>
      </div>
    </div>
    <div className="forecast-assumptions">
      <h5>予測の前提条件</h5>
      <ul>
        {data.assumptions?.map((assumption, index) => (
          <li key={index}>{assumption}</li>
        ))}
      </ul>
    </div>
  </div>
)

const MilestoneList = ({ milestones }) => (
  <div className="milestone-list">
    {milestones?.map((milestone, index) => (
      <div key={index} className={`milestone-item ${milestone.achieved ? 'achieved' : 'pending'}`}>
        <div className="milestone-icon">
          {milestone.achieved ? '✅' : '⏳'}
        </div>
        <div className="milestone-info">
          <h4>{milestone.name}</h4>
          <p>{milestone.description}</p>
          <div className="milestone-progress">
            <div className="progress-bar">
              <div 
                className="progress-fill"
                style={{ width: `${milestone.progress}%` }}
              />
            </div>
            <span className="progress-text">
              {formatNumber(milestone.current)} / {formatNumber(milestone.target)}
            </span>
          </div>
          {milestone.achievedDate && (
            <span className="achieved-date">達成日: {milestone.achievedDate}</span>
          )}
        </div>
      </div>
    ))}
  </div>
)

export default GrowthSection