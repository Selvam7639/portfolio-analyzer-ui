import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import api from '../services/api'
import Layout from '../components/Layout'
import { Search, FolderOpen, Trash2, Eye } from 'lucide-react'

const PortfolioList = () => {
  const [portfolios, setPortfolios] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const navigate = useNavigate()

  useEffect(() => {
    loadPortfolios()
  }, [])

  const loadPortfolios = async () => {
    try {
      const response = await api.getAllPortfolios()
      setPortfolios(response.data)
    } catch (error) {
      // Don't show error toast for 401/403 (auth errors) - they're handled by redirect
      if (error.response && error.response.status !== 401 && error.response.status !== 403) {
        toast.error('Failed to load portfolios')
      }
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id, clientName) => {
    if (!window.confirm(`Delete portfolio for ${clientName}?`)) return

    try {
      await api.deletePortfolio(id)
      toast.success('Portfolio deleted')
      loadPortfolios()
    } catch (error) {
      // Don't show error toast for 401/403 (auth errors) - they're handled by redirect
      if (error.response && error.response.status !== 401 && error.response.status !== 403) {
        toast.error('Failed to delete portfolio')
      }
    }
  }

  const filteredPortfolios = portfolios.filter(p =>
    p.clientName.toLowerCase().includes(searchTerm.toLowerCase())
  )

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
        <h1 className="page-title">My Portfolios</h1>
        <div className="form-group" style={{ marginBottom: 0, width: '300px' }}>
          <input
            type="text"
            className="form-input"
            placeholder="Search by client name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {filteredPortfolios.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">📁</div>
          <h3 className="empty-title">No Portfolios Found</h3>
          <p className="empty-description">
            {searchTerm ? 'Try a different search term' : 'Start by creating your first analysis'}
          </p>
        </div>
      ) : (
        <div className="portfolio-grid">
          {filteredPortfolios.map((portfolio) => (
            <div key={portfolio.id} className="portfolio-card">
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

              <div style={{ display: 'flex', gap: '8px', marginTop: '16px' }}>
                <button 
                  className="btn btn-secondary btn-sm"
                  onClick={() => navigate(`/portfolios/${portfolio.id}`)}
                  style={{ flex: 1 }}
                >
                  <Eye size={16} />
                  View
                </button>
                <button 
                  className="btn btn-danger btn-sm btn-icon"
                  onClick={(e) => {
                    e.stopPropagation()
                    handleDelete(portfolio.id, portfolio.clientName)
                  }}
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </Layout>
  )
}

export default PortfolioList
