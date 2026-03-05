import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts'

const COLORS = ['#667eea', '#764ba2', '#f093fb', '#4facfe', '#43e97b', '#fa709a', '#fee140', '#30cfd0']

const PortfolioChart = ({ holdings }) => {
  if (!holdings || holdings.length === 0) {
    return null
  }

  // Calculate data for Asset Type breakdown
  const assetTypeData = {}
  holdings.forEach(holding => {
    const type = holding.assetType
    const value = parseFloat(holding.currentValue || 0)
    
    if (assetTypeData[type]) {
      assetTypeData[type] += value
    } else {
      assetTypeData[type] = value
    }
  })

  const pieData = Object.keys(assetTypeData).map(type => ({
    name: type,
    value: assetTypeData[type]
  }))

  // Calculate data for individual holdings
  const barData = holdings.map(holding => ({
    name: holding.assetName,
    value: parseFloat(holding.currentValue || 0),
    return: parseFloat(holding.returnPercentage || 0)
  })).sort((a, b) => b.value - a.value)

  const totalValue = pieData.reduce((sum, item) => sum + item.value, 0)

  // Custom label for pie chart
  const renderCustomLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }) => {
    const RADIAN = Math.PI / 180
    const radius = innerRadius + (outerRadius - innerRadius) * 0.5
    const x = cx + radius * Math.cos(-midAngle * RADIAN)
    const y = cy + radius * Math.sin(-midAngle * RADIAN)

    return (
      <text 
        x={x} 
        y={y} 
        fill="white" 
        textAnchor={x > cx ? 'start' : 'end'} 
        dominantBaseline="central"
        style={{ fontWeight: 600, fontSize: '14px' }}
      >
        {`${(percent * 100).toFixed(0)}%`}
      </text>
    )
  }

  // Custom tooltip
  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      return (
        <div style={{
          background: 'white',
          padding: '12px',
          borderRadius: '8px',
          boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
          border: '2px solid #667eea'
        }}>
          <p style={{ margin: 0, fontWeight: 600, color: '#2d3748' }}>
            {payload[0].name}
          </p>
          <p style={{ margin: '4px 0 0 0', color: '#667eea', fontWeight: 600 }}>
            ₹{payload[0].value.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
          </p>
          <p style={{ margin: '2px 0 0 0', color: '#718096', fontSize: '0.9rem' }}>
            {((payload[0].value / totalValue) * 100).toFixed(1)}% of portfolio
          </p>
        </div>
      )
    }
    return null
  }

  return (
    <div className="card">
      <h2 className="card-title">📊 Portfolio Visualization</h2>

      <div className="charts-grid">
        {/* Pie Chart - Asset Allocation */}
        <div className="chart-card">
          <h3 className="chart-title">Asset Allocation</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={renderCustomLabel}
                outerRadius={100}
                fill="#8884d8"
                dataKey="value"
              >
                {pieData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
              <Legend 
                verticalAlign="bottom" 
                height={36}
                formatter={(value, entry) => {
                  const percentage = ((entry.payload.value / totalValue) * 100).toFixed(1)
                  return `${value} (${percentage}%)`
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Bar Chart - Holdings Value */}
        <div className="chart-card">
          <h3 className="chart-title">Holdings by Value</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={barData} margin={{ top: 5, right: 20, left: 20, bottom: 60 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis 
                dataKey="name" 
                angle={-45} 
                textAnchor="end" 
                height={80}
                tick={{ fontSize: 12 }}
              />
              <YAxis 
                tick={{ fontSize: 12 }}
                tickFormatter={(value) => `₹${(value / 1000).toFixed(0)}k`}
              />
              <Tooltip />
              <Bar dataKey="value" fill="#667eea" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-label">Total Holdings</div>
          <div className="stat-value">{holdings.length}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Total Value</div>
          <div className="stat-value">₹{totalValue.toLocaleString('en-IN', { maximumFractionDigits: 0 })}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Asset Types</div>
          <div className="stat-value">{Object.keys(assetTypeData).length}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Avg Return</div>
          <div className="stat-value" style={{ 
            color: holdings.reduce((sum, h) => sum + parseFloat(h.returnPercentage || 0), 0) / holdings.length >= 0 ? '#48bb78' : '#fc8181' 
          }}>
            {(holdings.reduce((sum, h) => sum + parseFloat(h.returnPercentage || 0), 0) / holdings.length).toFixed(2)}%
          </div>
        </div>
      </div>
    </div>
  )
}

export default PortfolioChart
