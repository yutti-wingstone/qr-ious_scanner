import React from 'react'
import { formatNumber, formatPercentage } from '../../../utils/formatters'

const ContentSection = ({ data }) => {
  if (!data) return null

  return (
    <div className="section-content">
      <div className="content-overview">
        <div className="metrics-grid">
          <MetricCard
            title="総URL数"
            value={formatNumber(data.totalUrls)}
            icon="🔗"
          />
          <MetricCard
            title="平均スキャン/URL"
            value={data.avgScansPerUrl}
            icon="📊"
          />
          <MetricCard
            title="バイラル率"
            value={formatPercentage(data.viralRate)}
            icon="🚀"
          />
          <MetricCard
            title="危険URL検出数"
            value={formatNumber(data.unsafeUrls)}
            icon="⚠️"
          />
        </div>
      </div>

      <div className="url-categories">
        <h3>URLカテゴリ分析</h3>
        <CategoryChart data={data.categories} />
      </div>

      <div className="viral-content">
        <h3>バイラルコンテンツ（スキャン数1000以上）</h3>
        <ViralContentList items={data.viralContent} />
      </div>

      <div className="content-lifecycle">
        <h3>コンテンツライフサイクル分析</h3>
        <LifecycleChart data={data.lifecycle} />
      </div>

      <div className="domain-analysis">
        <h3>ドメイン別分析</h3>
        <DomainTable data={data.topDomains} />
      </div>

      <div className="redirect-analysis">
        <h3>リダイレクト分析</h3>
        <div className="redirect-metrics">
          <div className="redirect-stat">
            <span className="stat-label">リダイレクト率</span>
            <span className="stat-value">{formatPercentage(data.redirectRate)}</span>
          </div>
          <div className="redirect-stat">
            <span className="stat-label">平均リダイレクト数</span>
            <span className="stat-value">{data.avgRedirectCount}</span>
          </div>
          <div className="redirect-stat">
            <span className="stat-label">最大チェーン長</span>
            <span className="stat-value">{data.maxRedirectChain}</span>
          </div>
        </div>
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

const CategoryChart = ({ data }) => (
  <div className="category-chart">
    {data?.map((category, index) => (
      <div key={index} className="category-item">
        <div className="category-header">
          <span className="category-name">{category.name}</span>
          <span className="category-count">{formatNumber(category.count)}件</span>
        </div>
        <div className="category-bar-wrapper">
          <div 
            className="category-bar"
            style={{ 
              width: `${category.percentage}%`,
              background: category.color || '#60a5fa'
            }}
          />
        </div>
      </div>
    ))}
  </div>
)

const ViralContentList = ({ items }) => (
  <div className="viral-list">
    {items?.map((item, index) => (
      <div key={index} className="viral-item">
        <div className="viral-rank">{index + 1}</div>
        <div className="viral-content-info">
          <h4>{item.title || 'タイトルなし'}</h4>
          <p className="viral-url">{item.url}</p>
          <div className="viral-stats">
            <span>🔥 {formatNumber(item.scanCount)}スキャン</span>
            <span>👥 {formatNumber(item.uniqueUsers)}ユーザー</span>
            <span>📅 {item.firstScanDate}</span>
          </div>
        </div>
        {item.growthRate > 0 && (
          <div className="viral-growth">
            <span className="growth-indicator">↑{item.growthRate}%</span>
          </div>
        )}
      </div>
    ))}
  </div>
)

const LifecycleChart = ({ data }) => {
  if (!data) return <div>データを読み込み中...</div>;
  
  return (
    <div className="lifecycle-chart">
      <div className="lifecycle-stages">
        {data.stages?.map((stage, index) => (
          <div key={index} className="lifecycle-stage">
            <h5>{stage.name}</h5>
            <div className="stage-value">{formatNumber(stage.count)}</div>
            <div className="stage-percentage">{formatPercentage(stage.percentage / 100)}</div>
          </div>
        ))}
      </div>
      <div className="lifecycle-insights">
        <h4>ライフサイクルインサイト</h4>
        <ul>
          <li>平均成長期間: {data.avgGrowthDuration || 0}日</li>
          <li>平均成熟期間: {data.avgMaturityDuration || 0}日</li>
          <li>再活性化率: {formatPercentage(data.reactivationRate || 0)}</li>
        </ul>
      </div>
    </div>
  );
}

const DomainTable = ({ data }) => (
  <div className="domain-table">
    <table>
      <thead>
        <tr>
          <th>ドメイン</th>
          <th>スキャン数</th>
          <th>ユニークURL数</th>
          <th>共有率</th>
          <th>安全性</th>
        </tr>
      </thead>
      <tbody>
        {data?.map((domain, index) => (
          <tr key={index}>
            <td>
              <div className="domain-info">
                <img 
                  src={`https://www.google.com/s2/favicons?domain=${domain.name}`} 
                  alt=""
                  className="domain-favicon"
                />
                <span>{domain.name}</span>
              </div>
            </td>
            <td>{formatNumber(domain.scanCount)}</td>
            <td>{formatNumber(domain.uniqueUrls)}</td>
            <td>{formatPercentage(domain.shareRate)}</td>
            <td>
              <span className={`safety-badge ${domain.safetyScore > 0.8 ? 'safe' : 'warning'}`}>
                {domain.safetyScore > 0.8 ? '安全' : '要注意'}
              </span>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
)

export default ContentSection