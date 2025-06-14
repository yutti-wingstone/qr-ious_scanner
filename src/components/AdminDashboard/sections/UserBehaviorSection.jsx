import React from 'react'
import { formatNumber, formatPercentage, formatDuration } from '../../../utils/formatters'

const UserBehaviorSection = ({ data }) => {
  if (!data) return null

  return (
    <div className="section-user-behavior">
      <div className="behavior-metrics">
        <MetricCard
          title="平均セッション時間"
          value={formatDuration(data.avgSessionDuration)}
          icon="⏱️"
        />
        <MetricCard
          title="平均スキャン数/ユーザー"
          value={data.avgScansPerUser}
          icon="📊"
        />
        <MetricCard
          title="バウンス率"
          value={formatPercentage(data.bounceRate)}
          icon="🚪"
        />
        <MetricCard
          title="7日間リテンション"
          value={formatPercentage(data.retention7Day)}
          icon="🔄"
        />
      </div>

      <div className="user-flow">
        <h3>ユーザーフロー分析</h3>
        <UserFlowChart data={data.userFlow} />
      </div>

      <div className="retention-cohort">
        <h3>リテンションコホート分析</h3>
        <CohortTable data={data.retentionCohort} />
      </div>

      <div className="engagement-metrics">
        <h3>エンゲージメント指標</h3>
        <EngagementChart data={data.engagement} />
      </div>

      <div className="session-analysis">
        <h3>セッション分析</h3>
        <SessionStats data={data.sessionStats} />
      </div>
    </div>
  )
}

const MetricCard = ({ title, value, icon }) => (
  <div className="metric-card">
    <div className="metric-header">
      <span className="metric-icon">{icon}</span>
      <h4>{title}</h4>
    </div>
    <div className="metric-value">{value}</div>
  </div>
)

const UserFlowChart = ({ data }) => (
  <div className="user-flow-chart">
    {data?.steps?.map((step, index) => (
      <div key={index} className="flow-step">
        <div className="step-info">
          <h4>{step.name}</h4>
          <span className="step-users">{formatNumber(step.users)}人</span>
        </div>
        {index < data.steps.length - 1 && (
          <div className="flow-arrow">
            <span className="conversion-rate">
              {formatPercentage(step.conversionRate)}
            </span>
          </div>
        )}
      </div>
    ))}
  </div>
)

const CohortTable = ({ data }) => {
  const getCellClass = (value) => {
    if (value >= 0.5) return 'retention-high'
    if (value >= 0.3) return 'retention-medium'
    return 'retention-low'
  }

  return (
    <div className="cohort-table-wrapper">
      <table className="cohort-table">
        <thead>
          <tr>
            <th>コホート</th>
            <th>サイズ</th>
            <th>Day 0</th>
            <th>Day 1</th>
            <th>Day 7</th>
            <th>Day 30</th>
          </tr>
        </thead>
        <tbody>
          {data?.cohorts?.map((cohort, index) => (
            <tr key={index}>
              <td>{cohort.period}</td>
              <td>{formatNumber(cohort.size)}</td>
              <td className={getCellClass(1)}>100%</td>
              <td className={getCellClass(cohort.day1)}>
                {formatPercentage(cohort.day1)}
              </td>
              <td className={getCellClass(cohort.day7)}>
                {formatPercentage(cohort.day7)}
              </td>
              <td className={getCellClass(cohort.day30)}>
                {formatPercentage(cohort.day30)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

const EngagementChart = ({ data }) => (
  <div className="engagement-chart">
    <div className="engagement-metrics-grid">
      {data?.metrics?.map((metric, index) => (
        <div key={index} className="engagement-metric">
          <h5>{metric.name}</h5>
          <div className="metric-bar">
            <div 
              className="bar-fill"
              style={{ width: `${metric.percentage}%` }}
            />
          </div>
          <span className="metric-label">{metric.value}</span>
        </div>
      ))}
    </div>
  </div>
)

const SessionStats = ({ data }) => (
  <div className="session-stats">
    <div className="stats-grid">
      <div className="stat-item">
        <h5>平均セッション数/日</h5>
        <div className="stat-value">{data?.avgSessionsPerDay || 0}</div>
      </div>
      <div className="stat-item">
        <h5>ピーク時間帯</h5>
        <div className="stat-value">{data?.peakHour || '-'}</div>
      </div>
      <div className="stat-item">
        <h5>平均セッション間隔</h5>
        <div className="stat-value">{data?.avgSessionInterval || '-'}</div>
      </div>
      <div className="stat-item">
        <h5>エンゲージメント率</h5>
        <div className="stat-value">{formatPercentage(data?.engagementRate || 0)}</div>
      </div>
    </div>
  </div>
)

export default UserBehaviorSection