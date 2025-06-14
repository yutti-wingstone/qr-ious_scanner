import React from 'react'
import { formatNumber, formatPercentage } from '../../../utils/formatters'

const GeographicSection = ({ data }) => {
  if (!data) return null

  return (
    <div className="section-geographic">
      <div className="geo-overview">
        <div className="metrics-grid">
          <MetricCard
            title="アクティブ都市数"
            value={formatNumber(data.activeCities)}
            icon="🏙️"
          />
          <MetricCard
            title="最多スキャン地域"
            value={data.topRegion}
            icon="📍"
          />
          <MetricCard
            title="地域カバー率"
            value={formatPercentage(data.regionCoverage)}
            icon="🗾"
          />
        </div>
      </div>

      <div className="geo-map">
        <h3>地域別スキャン分布</h3>
        <JapanMap data={data.regionData} />
      </div>

      <div className="city-ranking">
        <h3>都市別ランキング TOP20</h3>
        <CityRankingTable data={data.cityRanking} />
      </div>

      <div className="regional-trends">
        <h3>地域別トレンド分析</h3>
        <RegionalTrends data={data.regionalTrends} />
      </div>

      <div className="geo-insights">
        <h3>地域別インサイト</h3>
        <div className="insights-grid">
          {data.insights?.map((insight, index) => (
            <InsightCard key={index} data={insight} />
          ))}
        </div>
      </div>

      <div className="location-quality">
        <h3>位置情報精度分析</h3>
        <LocationQualityStats data={data.locationQuality} />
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

const JapanMap = ({ data }) => (
  <div className="japan-map-container">
    <div className="map-legend">
      <h4>スキャン密度</h4>
      <div className="legend-items">
        <div className="legend-item">
          <span className="legend-color" style={{ background: '#ff0000' }}></span>
          <span>高（1000+）</span>
        </div>
        <div className="legend-item">
          <span className="legend-color" style={{ background: '#ff8c00' }}></span>
          <span>中（100-999）</span>
        </div>
        <div className="legend-item">
          <span className="legend-color" style={{ background: '#ffcc00' }}></span>
          <span>低（1-99）</span>
        </div>
      </div>
    </div>
    <div className="region-list">
      {data?.regions?.map((region, index) => (
        <div key={index} className="region-item">
          <div className="region-bar">
            <span className="region-name">{region.name}</span>
            <div className="bar-wrapper">
              <div 
                className="bar"
                style={{ 
                  width: `${region.percentage}%`,
                  background: getRegionColor(region.scanCount)
                }}
              />
            </div>
            <span className="region-count">{formatNumber(region.scanCount)}</span>
          </div>
        </div>
      ))}
    </div>
  </div>
)

const getRegionColor = (count) => {
  if (count >= 1000) return '#ff0000'
  if (count >= 100) return '#ff8c00'
  return '#ffcc00'
}

const CityRankingTable = ({ data }) => (
  <div className="city-ranking-table">
    <table>
      <thead>
        <tr>
          <th>順位</th>
          <th>都市名</th>
          <th>都道府県</th>
          <th>スキャン数</th>
          <th>ユーザー数</th>
          <th>成長率</th>
        </tr>
      </thead>
      <tbody>
        {data?.cities?.map((city, index) => (
          <tr key={index}>
            <td className="rank">{index + 1}</td>
            <td className="city-name">{city.name}</td>
            <td>{city.prefecture}</td>
            <td>{formatNumber(city.scanCount)}</td>
            <td>{formatNumber(city.userCount)}</td>
            <td className={`growth ${city.growth >= 0 ? 'positive' : 'negative'}`}>
              {city.growth >= 0 ? '+' : ''}{city.growth}%
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
)

const RegionalTrends = ({ data }) => (
  <div className="regional-trends-grid">
    {data?.trends?.map((trend, index) => (
      <div key={index} className="trend-card">
        <h4>{trend.region}</h4>
        <div className="trend-stats">
          <div className="trend-stat">
            <span className="stat-label">週間成長率</span>
            <span className={`stat-value ${trend.weeklyGrowth >= 0 ? 'positive' : 'negative'}`}>
              {trend.weeklyGrowth >= 0 ? '+' : ''}{trend.weeklyGrowth}%
            </span>
          </div>
          <div className="trend-stat">
            <span className="stat-label">アクティブ率</span>
            <span className="stat-value">{formatPercentage(trend.activeRate)}</span>
          </div>
        </div>
        <div className="trend-insight">{trend.insight}</div>
      </div>
    ))}
  </div>
)

const InsightCard = ({ data }) => (
  <div className="insight-card">
    <div className="insight-header">
      <span className="insight-icon">{data.icon}</span>
      <h4>{data.title}</h4>
    </div>
    <p>{data.description}</p>
    {data.metrics && (
      <div className="insight-metrics">
        {data.metrics.map((metric, index) => (
          <div key={index} className="insight-metric">
            <span className="metric-label">{metric.label}</span>
            <span className="metric-value">{metric.value}</span>
          </div>
        ))}
      </div>
    )}
  </div>
)

const LocationQualityStats = ({ data }) => (
  <div className="location-quality-stats">
    <div className="quality-metrics">
      <div className="quality-metric">
        <h5>高精度位置情報</h5>
        <div className="metric-value">{formatPercentage(data?.highAccuracy || 0)}</div>
        <div className="metric-desc">GPS使用</div>
      </div>
      <div className="quality-metric">
        <h5>中精度位置情報</h5>
        <div className="metric-value">{formatPercentage(data?.mediumAccuracy || 0)}</div>
        <div className="metric-desc">Wi-Fi/Cell</div>
      </div>
      <div className="quality-metric">
        <h5>低精度位置情報</h5>
        <div className="metric-value">{formatPercentage(data?.lowAccuracy || 0)}</div>
        <div className="metric-desc">IP推定</div>
      </div>
      <div className="quality-metric">
        <h5>位置情報なし</h5>
        <div className="metric-value">{formatPercentage(data?.noLocation || 0)}</div>
        <div className="metric-desc">未取得</div>
      </div>
    </div>
  </div>
)

export default GeographicSection