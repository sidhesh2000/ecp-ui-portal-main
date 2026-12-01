import React, { useEffect, useState } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Sector } from 'recharts';
import MetricCard from './ui/MetricCard';
import DataTable from './ui/DataTable';
import PageHeader from './ui/PageHeader';
import Button from './ui/Button';
import './dashboard.css';
import "../styles/mfe-filters.css"
import { fetchSummaryData, fetchTimelineData } from '../services/api';
import MfeCard from './ui/MfeCard';

const defaultMfeColors: Record<string, string> = {
  portal: '#007bff',
  compute: '#28a745',
  storage: '#ffc107',
  network: '#6f42c1',
  identity: '#dc3545',
  all: '#343a40',
};

const hexShade = (hex: string, percent: number) => {
  // simple light/darken utility, percent positive = lighten, negative = darken
  try {
    const h = hex.replace('#', '').trim()
    const num = parseInt(h.length === 3 ? h.split('').map(c=>c+c).join('') : h, 16)
    const r = (num >> 16) + Math.round(255 * (percent / 100))
    const g = ((num >> 8) & 0x00FF) + Math.round(255 * (percent / 100))
    const b = (num & 0x0000FF) + Math.round(255 * (percent / 100))
    const clamp = (v: number) => Math.max(0, Math.min(255, v))
    return `#${((1 << 24) + (clamp(r) << 16) + (clamp(g) << 8) + clamp(b)).toString(16).slice(1)}`
  } catch (e) {
    return hex
  }
}

// Theme-specific palettes to ensure distinct colors per MFE
const themePalettes: Record<string, string[]> = {
  'theme-1': ['#007bff', '#28a745', '#ffc107', '#6f42c1', '#dc3545'],
  'theme-2': ['#60a5fa', '#94a3b8', '#f59e0b', '#7c3aed', '#f87171'],
  'theme-3': ['#16a34a', '#bbf7d0', '#86efac', '#059669', '#164e63'],
  'theme-4': ['#fb923c', '#ffd7b5', '#f97316', '#ea580c', '#7c2d12'],
  'theme-5': ['#8b5cf6', '#7c3aed', '#a78bfa', '#6d28d9', '#fb7185'],
  'theme-6': ['#334155', '#94a3b8', '#64748b', '#0f1724', '#0ea5e9'],
  'theme-7': ['#06b6d4', '#bff0fb', '#0891b2', '#045e66', '#065f46'],
  'theme-8': ['#ef4444', '#ffd1d1', '#f97373', '#dc2626', '#7f1d1d'],
  'theme-9': ['#8b5cf6', '#d9ccff', '#7c3aed', '#5b21b6', '#a78bfa'],
  'theme-10': ['#0ea5e9', '#cfeeff', '#0284c7', '#0369a1', '#075985']
}

const computeThemeColors = () => {
  if (typeof document === 'undefined') return defaultMfeColors
  const bodyClasses = Array.from(document.body.classList)
  const themeClass = bodyClasses.find(c => c.startsWith('theme-')) || ''

  // If theme-1 is active, return the exact default palette to avoid
  // any computed or inherited CSS variable overrides.
  if (themeClass === 'theme-1') return defaultMfeColors

  // Determine theme class (if any). If a `theme-N` class is present, prioritize
  // class-driven palettes; only use inline body CSS variables when there is
  // no theme class (custom theme applied via inline styles).
  if (themeClass && themeClass !== 'theme-1') {
    // If we have an explicit palette for the theme class, use it
    if (themePalettes[themeClass]) {
      const pal = themePalettes[themeClass]
      return {
        portal: pal[0],
        compute: pal[1],
        storage: pal[2],
        network: pal[3],
        identity: pal[4],
        all: '#343a40'
      }
    }
    // fall through to generated palette below for unknown theme classes
  }

  // If no explicit theme class was applied, check for inline custom theme vars on body
  const bodyInlinePrimary = document.body.style.getPropertyValue('--primary')?.trim()
  const bodyInlineSecondary = document.body.style.getPropertyValue('--secondary')?.trim()
  if (!themeClass || themeClass === '') {
    if (bodyInlinePrimary) {
      const pal = [bodyInlinePrimary, bodyInlineSecondary || defaultMfeColors.compute, hexShade(bodyInlinePrimary, 18), hexShade(bodyInlineSecondary || defaultMfeColors.compute, -18), hexShade(bodyInlinePrimary, -30)]
      return {
        portal: pal[0],
        compute: pal[1],
        storage: pal[2],
        network: pal[3],
        identity: pal[4],
        all: document.body.style.getPropertyValue('--header-text')?.trim() || defaultMfeColors.all,
      }
    }
    // default to theme-1 colors when there is neither a theme class nor inline vars
    return defaultMfeColors
  }

  // Helper: generate a distinct 5-color palette from primary/secondary
  const generatePalette = (primary: string, secondary: string) => {
    const p = primary || defaultMfeColors.portal
    const s = secondary || defaultMfeColors.compute
    // Mix and create variations to avoid repeating same color
    return [
      p,
      s,
      hexShade(p, 18),
      hexShade(s, -18),
      hexShade(p, -30)
    ]
  }

  

  // For custom themes or others, derive from CSS variables and generate a palette
  const cs = getComputedStyle(document.documentElement)
  const primary = cs.getPropertyValue('--primary')?.trim() || defaultMfeColors.portal
  const secondary = cs.getPropertyValue('--secondary')?.trim() || defaultMfeColors.compute
  const pal = generatePalette(primary, secondary)
  return {
    portal: pal[0],
    compute: pal[1],
    storage: pal[2],
    network: pal[3],
    identity: pal[4],
    all: cs.getPropertyValue('--header-text')?.trim() || defaultMfeColors.all,
  }
}

// Custom active shape to 'pull out' the selected pie slice
  const renderActiveShape = (props: any) => {
  const RADIAN = Math.PI / 180;
  const {
    cx,
    cy,
    midAngle,
    innerRadius,
    outerRadius,
    startAngle,
    endAngle,
    fill,
  } = props;

  const offset = 12;
  const dx = Math.cos(-midAngle * RADIAN) * offset;
  const dy = Math.sin(-midAngle * RADIAN) * offset;

  // single shifted sector to avoid extra drawn ring/line artifacts
  return (
    <g>
      <Sector
        cx={cx + dx}
        cy={cy + dy}
        innerRadius={innerRadius}
        outerRadius={outerRadius}
        startAngle={startAngle}
        endAngle={endAngle}
        fill={fill}
        stroke="none"
      />
    </g>
  );
};

const Dashboard: React.FC = () => {
  const [summary, setSummary] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedMfe, setSelectedMfe] = useState<string>('all');
  const [search, setSearch] = useState('');
  const [topPagesFilter, setTopPagesFilter] = useState<string>('all');
  const [topPagesCount, setTopPagesCount] = useState<number>(5);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [timelineData, setTimelineData] = useState<any[]>([]);
  const [themeColors, setThemeColors] = useState<Record<string,string>>(defaultMfeColors);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true)
        const result = await fetchSummaryData()
        if (result && result.success) {
          setSummary(result.data)
        } else if (result) {
          // fallback if api returned direct object
          setSummary(result)
        } else {
          setError('Failed to load dashboard')
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load dashboard')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, []);

  // observe body class changes so theme switching updates chart colors
  useEffect(() => {
    const apply = () => setThemeColors(computeThemeColors())
    apply()
    const mo = new MutationObserver(mutations => {
      for (const m of mutations) {
        if (m.type === 'attributes') {
          const attr = (m as any).attributeName
          if (attr === 'class' || attr === 'style') { apply(); break }
        }
      }
    })
    mo.observe(document.body, { attributes: true })
    return () => mo.disconnect()
  }, [])

  // Fetch timeline data using API service - SINGLE CALL ONLY
  useEffect(() => {
    const loadTimelineData = async () => {
      try {
        const data = await fetchTimelineData();

        if (data.eventsData && Array.isArray(data.eventsData)) {
          // Process events into 2-hour intervals with shorter labels
          const intervals = Array.from({ length: 12 }, (_, i) => {
            const startHour = i * 2;
            const endHour = startHour + 2;
            return {
              time_range: `${startHour}-${endHour}`,
              events: 0
            };
          });

          // Count events in each interval
          data.eventsData.forEach((event: any) => {
            if (event.timestamp) {
              const eventDate = new Date(event.timestamp * 1000);
              const eventHour = eventDate.getHours();
              const intervalIndex = Math.floor(eventHour / 2);
              if (intervalIndex < 12) {
                intervals[intervalIndex].events++;
              }
            }
          });

          setTimelineData(intervals);
          console.log('Timeline data processed:', intervals);
        } else {
          console.warn('No eventsData found in timeline response:', data);
          setTimelineData([]);
        }
      } catch (error) {
        console.error('Error fetching timeline data:', error);
        setTimelineData([]);
      }
    };

    loadTimelineData();
  }, []);

  if (loading) return <div className="modern-loading"><div className="loading-spinner"></div><p>Loading dashboard...</p></div>;
  if (error || !summary) return <div className="modern-error"><div className="error-icon">⚠️</div><h3>Unable to load dashboard</h3><p>{error}</p></div>;

  // mfe data
  const metrics = summary.summary || {};
  const mfeStats = summary.mfe_page_statistics?.mfe || summary.page_views_by_mfe || {};
  const mfeList = Object.keys(defaultMfeColors).filter(mfe => mfe !== 'all');
  const mfeBoxes = mfeList.map(mfe => ({
    mfe,
    count: mfeStats[mfe] || 0,
    color: themeColors[mfe] || defaultMfeColors[mfe],
  }));

  const pieData = mfeBoxes.map(({ mfe, count, color }) => ({ name: mfe, value: count, fill: color }));

  // Table filtering
  let tableRows = summary.popular_pages;
  if (selectedMfe !== 'all') tableRows = tableRows.filter((row: any) => row.mfe === selectedMfe);
  if (search) tableRows = tableRows.filter((row: any) => row.url.toLowerCase().includes(search.toLowerCase()));
  // compute total views for the currently filtered table (used for percent column)
  const totalFilteredViews = tableRows.reduce((s: number, r: any) => s + (Number(r.views) || 0), 0)
  // DataTable will handle pagination internally

  const tableColumns = ([
    { key: 'url', label: 'URL', render: (row: any) => <code>{row.url}</code> },
    { key: 'views', label: 'Views', render: (row: any) => row.views, width: '100px' },
    { key: 'percentage', label: 'Percentage', render: (row: any) => `${totalFilteredViews > 0 ? Math.round((row.views / totalFilteredViews) * 100) : 0}%`, width: '100px' },
    { key: 'mfe', label: 'MFE', render: (row: any) => <span className={`mfe-badge mfe-${row.mfe}`}>{row.mfe}</span>, width: '110px' },
  ] as any)

  return (
    <div className="dashboard-page">
      <PageHeader
        title={<>ECP Portal Analytics Dashboard</>}
        subtitle={<>Monitor ECP UI portal engagement, feature interactions, and real‑time event trends.</>}
        actions={<Button variant="outline" className="btn-refresh" onClick={() => window.location.reload()}><span className="btn-icon">🔄</span>Refresh</Button>}
      />

      <div className="dashboard-grid">
        {/* Top-left: Metrics */}
        <div className="grid-metrics">
          <div className="chart-card metrics-card">
            <h3 className="chart-title">
              <i className="fas fa-tachometer-alt chart-icon"></i>
              Key Metrics
            </h3>
            <div className="chart-content">
              <div className="metrics-grid">
                <MetricCard icon={<span>📈</span>} value={metrics.total_events} label="Total Events" />
                <MetricCard icon={<span>👁️</span>} value={metrics.total_page_views} label="Page Views" />
                <MetricCard icon={<span>👆</span>} value={metrics.total_interactions} label="Interactions" />
                <MetricCard icon={<span>🔐</span>} value={metrics.total_logins} label="Logins" />
                <MetricCard icon={<span>🌐</span>} value={metrics.unique_ips} label="Unique IPs" />
                <MetricCard icon={<span>💻</span>} value={metrics.unique_sessions} label="Sessions" />
              </div>
            </div>
          </div>
        </div>

        {/* Top-right: Donut */}
        <div className="grid-donut">
          <div className="chart-card donut-card">
            <h3 className="chart-title">
              <i className="fas fa-chart-pie chart-icon"></i>
              Page Views Distribution
            </h3>
            <div className="chart-content">
              <div className="donut-chart-wrapper">
                <div className="donut-chart">
                  <div className="donut-center">
                    <span className="donut-value">{metrics.total_page_views}</span>
                    <span className="donut-label">Total Views</span>
                  </div>
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      {/* @ts-ignore: Recharts Pie activeIndex typing mismatch in our dependency */}
                      <Pie
                        data={pieData}
                        cx="50%"
                        cy="50%"
                        innerRadius={45}
                        outerRadius={80}
                        paddingAngle={2}
                        dataKey="value"
                        {...({ activeIndex: activeIndex as any, activeShape: renderActiveShape } as any)}
                        onClick={(_, index) => setActiveIndex((prev) => (prev === index ? null : index))}
                        onMouseEnter={() => { /* disable hover-driven highlight */ }}
                        onMouseLeave={() => { /* disable hover-driven highlight */ }}
                      >
                        {pieData.map((entry, index) => (
                          <Cell
                            key={`cell-${index}`}
                            fill={entry.fill}
                            cursor="pointer"
                          />
                        ))}
                      </Pie>
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="donut-legend">
                  {pieData.map(({ name, value, fill }, index) => {
                    const total = pieData.reduce((sum, m) => sum + m.value, 0) || 1;
                    const percentage = Math.round((value / total) * 100);
                    const idx = index;
                    return (
                      <div
                        key={name}
                        className={`legend-item ${activeIndex === idx ? 'active' : ''}`}
                        onClick={() => setActiveIndex((prev) => (prev === idx ? null : idx))}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setActiveIndex((prev) => (prev === idx ? null : idx)); } }}
                        style={{ cursor: 'pointer' }}
                      >
                        <span className="legend-dot" style={{ backgroundColor: fill }} onClick={(e) => { e.stopPropagation(); setActiveIndex((prev) => (prev === idx ? null : idx)); }} />
                        <span className="legend-text" onClick={(e) => { e.stopPropagation(); setActiveIndex((prev) => (prev === idx ? null : idx)); }}>{name.charAt(0).toUpperCase() + name.slice(1)}: {value} views ({percentage}%)</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom-left: Timeline */}
        <div className="grid-timeline">
          <div className="chart-card timeline-card">
            <h3 className="chart-title">
              <i className="fas fa-chart-line chart-icon"></i>
              {`Events Timeline For Last 24 Hours`}
            </h3>
            <div className="chart-content">
              <div className="timeline-chart">
                <div className="timeline-bars">
                  {timelineData && timelineData.length > 0 ? timelineData.map((item: any) => {
                    const maxEvents = Math.max(...timelineData.map((t: any) => t.events), 1);
                    const heightPercent = item.events > 0 ? Math.max((item.events / maxEvents) * 85, 15) : 8;
                    const isPeak = maxEvents > 0 && item.events === maxEvents && item.events > 0;
                    return (
                      <div key={item.time_range} className="timeline-bar-container">
                        <div className="timeline-bar-track" title={`${item.time_range}: ${item.events} events${isPeak ? ' (Peak Hour)' : ''}`}>
                          <div className={`timeline-bar ${isPeak ? 'peak-hour' : ''}`} style={{ height: `${heightPercent}%`, backgroundColor: isPeak ? '#ff6b35' : 'var(--primary, #3b82f6)', boxShadow: isPeak ? '0 0 8px rgba(255, 107, 53, 0.5)' : 'none' }} />
                        </div>
                        <span className="timeline-label">{item.time_range}</span>
                      </div>
                    );
                  }) : (
                    <div className="timeline-loading">Loading timeline data...</div>
                  )}
                </div>
                <div className="timeline-legend">
                  <div className="legend-item">
                    <span className="legend-dot" style={{ backgroundColor: 'var(--primary, #3b82f6)' }}></span>
                    <span className="legend-text">Events per 2-hour interval</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom-right: Top Pages */}
        <div className="grid-toppages">
          <div className="chart-card performance-card">
            <h3 className="chart-title">
              <i className="fas fa-chart-bar chart-icon"></i>
              Top Popular Pages
              <div className="chart-controls">
                <select value={topPagesFilter} onChange={e => setTopPagesFilter(e.target.value)} className="chart-select">
                  <option value="all">All MFEs</option>
                  {mfeList.map(mfe => (<option key={mfe} value={mfe}>{mfe.charAt(0).toUpperCase() + mfe.slice(1)}</option>))}
                </select>
                <select value={topPagesCount} onChange={e => setTopPagesCount(Number(e.target.value))} className="chart-select">
                  <option value={5}>Top 5</option>
                  <option value={10}>Top 10</option>
                </select>
              </div>
            </h3>
            <div className="chart-content">
              <div className="performance-chart">
                {(() => {
                  let pages = summary.popular_pages;
                  if (topPagesFilter !== 'all') pages = pages.filter((p: any) => p.mfe === topPagesFilter);
                  const topPages = pages.sort((a: any, b: any) => b.views - a.views).slice(0, topPagesCount);
                  const totalViewsInTopPages = topPages.reduce((sum: number, p: any) => sum + p.views, 0);
                    return topPages.map((page: any, index: number) => {
                    const percentage = totalViewsInTopPages > 0 ? Math.round((page.views / totalViewsInTopPages) * 100) : 0;
                    return (
                      <div key={`${page.url}-${index}`} className="performance-item">
                        <div className="perf-header">
                          <span className="perf-label" title={page.url}>{page.url.length > 25 ? `${page.url.substring(0, 25)}...` : page.url}</span>
                          <span className="perf-value">{percentage}%</span>
                        </div>
                        <div className="perf-bar-track"><div className="perf-bar-fill" style={{ width: `${percentage}%`, backgroundColor: themeColors[page.mfe] || defaultMfeColors[page.mfe] || '#6c757d' }}></div></div>
                      </div>
                    );
                  });
                })()}
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="chart-card mfe-blocks-card">
        <h3 className="chart-title">
          <i className="fas fa-layer-group chart-icon"></i>
            <span className="chart-main-text" style={{ display: 'inline-block', marginLeft: 8 }}>
            Page Views by MFE
            </span>
            <span
              className="chart-subtext"
              style={{
                display: 'inline-block',
                marginLeft: 12,
                fontStyle: 'italic',
                fontSize: '0.85rem',
                color: 'var(--muted-text, #6c757d)',
                verticalAlign: 'middle'
              }}
            >
              (Click an MFE to filter the table below.)
            </span>
        </h3>
        <div className="chart-content">
          <div className="mfe-filters">
            <MfeCard name="All MFEs" count={mfeStats.all || mfeBoxes.find(b => b.mfe === 'all')?.count || 0} onClick={() => setSelectedMfe('all')} active={selectedMfe === 'all'} color={themeColors.all || defaultMfeColors.all} />
            {mfeBoxes.map(({ mfe, count, color }) => (
              <MfeCard key={mfe} name={mfe.charAt(0).toUpperCase() + mfe.slice(1)} count={count} onClick={() => setSelectedMfe(mfe)} active={selectedMfe === mfe} color={color} />
            ))}
          </div>
        </div>
      </div>

      <div className="table-section">
        <div className="section-header">
          <h2 className="section-title">Popular Pages</h2>
          <input className="search-input" placeholder="Search URL..." value={search} onChange={e => { setSearch(e.target.value); }} />
        </div>
        <DataTable
          columns={tableColumns}
          data={tableRows}
          searchable={false}
          sortable
          pagination
          pageSizeOptions={[10, 20, 50]}
          emptyMessage={'No page view data available.'}
        />
      </div>
    </div>
  );
};

export default Dashboard;