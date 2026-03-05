import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import api from '../services/api'
import { 
  TrendingUp, 
  FolderOpen, 
  Activity, 
  DollarSign,
  ArrowRight,
  Plus
} from 'lucide-react'
import Layout from '../components/Layout'

const Dashboard = () => {
  const [portfolios, setPortfolios] = useState([])
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState({
    totalPortfolios: 0,
    totalValue: 0,
    avgReturn: 0,
    thisMonth: 0
  })
  const navigate = useNavigate()

  useEffect(() => {
    loadDashboardData()
  }, [])

  const loadDashboardData = async () => {
    try {
      const response = await api.getAllPortfolios()
      const allPortfolios = response.data
      
      setPortfolios(allPortfolios.slice(0, 5)) // Recent 5
      
      // Calculate stats
      const totalValue = allPortfolios.reduce((sum, p) => sum + parseFloat(p.totalValue || 0), 0)
      const thisMonthCount = allPortfolios.filter(p => {
        const date = new Date(p.analyzedAt)
        const now = new Date()
        return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear()
      }).length

      setStats({
        totalPortfolios: allPortfolios.length,
        totalValue: totalValue,
        avgReturn: 8.5, // Placeholder
        thisMonth: thisMonthCount
      })
    } catch (error) {
      // Don't show error toast for 401/403 (auth errors) - they're handled by redirect
      if (error.response && error.response.status !== 401 && error.response.status !== 403) {
        toast.error('Failed to load dashboard data')
      }
    } finally {
      setLoading(false)
    }
  }

  const formatCurrency = (value) => {
    return `₹${parseFloat(value).toLocaleString('en-IN', { maximumFractionDigits: 0 })}`
  }

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    })
  }

  if (loading) {
    return (
      <Layout>
        <div className="loading-overlay">
          <div className="spinner"></div>
        </div>
      </Layout>
    )
  }

  return (
    <Layout>
      <div className="top-bar">
        <h1 className="page-title">Dashboard</h1>
        <button 
          className="btn btn-primary"
          onClick={() => navigate('/analyze')}
        >
          <Plus size={20} />
          New Analysis
        </button>
      </div>

      {/* Stats Grid */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-label">Total Portfolios</div>
          <div className="stat-value">{stats.totalPortfolios}</div>
          <div className="stat-change positive">
            <TrendingUp size={16} />
            {stats.thisMonth} this month
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-label">Total Value</div>
          <div className="stat-value">{formatCurrency(stats.totalValue)}</div>
          <div className="stat-change positive">
            <DollarSign size={16} />
            Across all clients
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-label">Avg Return</div>
          <div className="stat-value">{stats.avgReturn}%</div>
          <div className="stat-change positive">
            <Activity size={16} />
            Portfolio performance
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-label">This Month</div>
          <div className="stat-value">{stats.thisMonth}</div>
          <div className="stat-change">
            <FolderOpen size={16} />
            New analyses
          </div>
        </div>
      </div>

      {/* Recent Portfolios */}
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">
            <FolderOpen size={24} />
            Recent Portfolios
          </h2>
          <button 
            className="btn btn-secondary btn-sm"
            onClick={() => navigate('/portfolios')}
          >
            View All
            <ArrowRight size={16} />
          </button>
        </div>

        {portfolios.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📊</div>
            <h3 className="empty-title">No Portfolios Yet</h3>
            <p className="empty-description">
              Start by creating your first portfolio analysis
            </p>
            <button 
              className="btn btn-primary"
              onClick={() => navigate('/analyze')}
            >
              <Plus size={20} />
              Create First Analysis
            </button>
          </div>
        ) : (
          <div className="portfolio-grid">
            {portfolios.map((portfolio) => (
              <div 
                key={portfolio.id} 
                className="portfolio-card"
                onClick={() => navigate(`/portfolios/${portfolio.id}`)}
              >
                <div className="portfolio-header">
                  <div>
                    <div className="portfolio-client">{portfolio.clientName}</div>
                    <div className="portfolio-date">{formatDate(portfolio.analyzedAt)}</div>
                  </div>
                </div>
                
                <div className="portfolio-value">
                  {formatCurrency(portfolio.totalValue)}
                </div>
                
                <div className="portfolio-meta">
                  <span className={`meta-badge risk-${portfolio.riskProfile.toLowerCase()}`}>
                    {portfolio.riskProfile}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Layout>
  )
}

export default Dashboard
