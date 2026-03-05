import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import api from '../services/api'
import Layout from '../components/Layout'
import PortfolioChart from '../components/PortfolioChart'
import { ArrowLeft, Trash2, Edit, Download, X, Plus, Zap } from 'lucide-react'
import { exportToPDF } from '../utils/pdfExport'

const PortfolioDetail = () => {
  const { id } = useParams()
  const [portfolio, setPortfolio] = useState(null)
  const [holdings, setHoldings] = useState([])
  const [loading, setLoading] = useState(true)
  const [analyzing, setAnalyzing] = useState(false)
  const [editingHolding, setEditingHolding] = useState(null)
  const [editedData, setEditedData] = useState({})
  const [activeTab, setActiveTab] = useState('chart')
  const navigate = useNavigate()

  useEffect(() => {
    loadPortfolio()
  }, [id])

  const loadPortfolio = async () => {
    try {
      const response = await api.getPortfolioById(id)
      setPortfolio(response.data)
      
      // Parse holdings from JSON string
      if (response.data.holdingsJson) {
        const parsedHoldings = JSON.parse(response.data.holdingsJson)
        setHoldings(parsedHoldings)
      }
    } catch (error) {
      // Don't show error toast for 401/403 (auth errors) - they're handled by redirect
      if (error.response && error.response.status !== 401 && error.response.status !== 403) {
        toast.error('Failed to load portfolio')
        navigate('/portfolios')
      }
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async () => {
    if (!window.confirm('Delete this portfolio?')) return

    try {
      await api.deletePortfolio(id)
      toast.success('Portfolio deleted')
      navigate('/portfolios')
    } catch (error) {
      // Don't show error toast for 401/403 (auth errors) - they're handled by redirect
      if (error.response && error.response.status !== 401 && error.response.status !== 403) {
        toast.error('Failed to delete')
      }
    }
  }

  const handleExportPDF = () => {
    const portfolioData = {
      clientName: portfolio.clientName,
      riskProfile: portfolio.riskProfile,
      totalValue: portfolio.totalValue,
      holdings: holdings
    }

    const analysisResult = portfolio.aiAnalysis ? { summary: portfolio.aiAnalysis } : null
    
    exportToPDF(portfolioData, analysisResult, portfolio.quarterlyReport)
    toast.success('PDF downloaded!')
  }

  const handleAnalyzePortfolio = async () => {
    setAnalyzing(true)
    try {
      // create a normalized copy similar to form output
      const portfolioData = {
        clientName: portfolio.clientName,
        riskProfile: portfolio.riskProfile,
        totalValue: parseFloat(portfolio.totalValue) || 0,
        holdings: holdings.map(h => ({
          ...h,
          quantity: parseInt(h.quantity, 10) || 0,
          currentPrice: parseFloat(h.currentPrice) || 0,
          investedAmount: parseFloat(h.investedAmount) || 0,
          currentValue: parseFloat(h.currentValue) || 0,
          returnPercentage: parseFloat(h.returnPercentage) || 0
        }))
      }

      const response = await api.analyzePortfolio(portfolioData)
      
      // Combine all parts of the analysis into a formatted string
      const analysisData = response.data
      let fullAnalysis = ''
      
      if (analysisData.summary) {
        fullAnalysis += `## Summary\n${analysisData.summary}\n\n`
      }
      if (analysisData.recommendations) {
        fullAnalysis += `## Recommendations\n${analysisData.recommendations}\n\n`
      }
      if (analysisData.riskAssessment) {
        fullAnalysis += `## Risk Assessment\n${analysisData.riskAssessment}`
      }

      // Save to backend and get updated portfolio
      const updateResponse = await api.updatePortfolio(id, { aiAnalysis: fullAnalysis })
      
      // Use the response from PATCH to update state
      setPortfolio(updateResponse.data)
      toast.success('Portfolio analyzed successfully!')
    } catch (error) {
      toast.error('Failed to analyze portfolio')
      console.error(error)
    } finally {
      setAnalyzing(false)
    }
  }

  const openEditModal = (holding, index) => {
    setEditingHolding(index)
    setEditedData({ ...holding })
  }

  const closeEditModal = () => {
    setEditingHolding(null)
    setEditedData({})
  }

  const handleSaveHolding = () => {
    const updatedHoldings = [...holdings]
    updatedHoldings[editingHolding] = editedData
    setHoldings(updatedHoldings)
    // Persist updated holdings to backend
    (async () => {
      try {
        await api.updatePortfolio(id, { holdingsJson: JSON.stringify(updatedHoldings) })
        toast.success('Holding updated successfully!')
      } catch (err) {
        toast.error('Failed to update holding on server')
        console.error(err)
      } finally {
        closeEditModal()
      }
    })()
  }

  const addHolding = () => {
    const newHolding = {
      assetName: '',
      assetType: 'Equity',
      quantity: 0,
      currentPrice: 0,
      investedAmount: 0,
      currentValue: 0,
      returnPercentage: 0
    }
    setHoldings([...holdings, newHolding])
    openEditModal(newHolding, holdings.length)
  }

  const handleEditFieldChange = (field, value) => {
    const updated = { ...editedData }
    
    if (field === 'quantity' || field === 'currentPrice') {
      const qty = field === 'quantity' ? parseFloat(value) : updated.quantity
      const price = field === 'currentPrice' ? parseFloat(value) : updated.currentPrice
      updated.currentValue = (qty * price).toFixed(2)
    }
    
    if (field === 'investedAmount' || field === 'currentValue') {
      const invested = field === 'investedAmount' ? parseFloat(value) : updated.investedAmount
      const current = field === 'currentValue' ? parseFloat(value) : updated.currentValue
      if (invested > 0) {
        updated.returnPercentage = (((current - invested) / invested) * 100).toFixed(2)
      }
    }
    
    updated[field] = value
    setEditedData(updated)
  }

  const formatAnalysisText = (text) => {
    if (!text) return null
    
    const lines = text.split('\n')
    const elements = []
    
    lines.forEach((line, lineIndex) => {
      if (!line.trim()) {
        elements.push(<div key={`empty-${lineIndex}`} style={{ height: '12px' }} />)
        return
      }
      
      // Handle headings (# ## ###)
      const headingMatch = line.match(/^(#+)\s+(.+)$/)
      if (headingMatch) {
        const level = headingMatch[1].length
        const content = headingMatch[2]
        const sizes = { 1: '1.3rem', 2: '1.1rem', 3: '1rem' }
        const margins = { 1: '24px 0 12px 0', 2: '20px 0 10px 0', 3: '16px 0 8px 0' }
        
        elements.push(
          <div
            key={`heading-${lineIndex}`}
            style={{
              fontSize: sizes[level] || '1rem',
              fontWeight: '700',
              margin: margins[level] || '16px 0 8px 0',
              color: '#2d3748'
            }}
          >
            {formatInlineText(content)}
          </div>
        )
        return
      }
      
      // Regular paragraph
      elements.push(
        <p
          key={`para-${lineIndex}`}
          style={{
            margin: '12px 0',
            lineHeight: '1.6',
            color: '#4a5568',
            fontSize: '0.95rem'
          }}
        >
          {formatInlineText(line)}
        </p>
      )
    })
    
    return elements
  }
  
  const formatInlineText = (text) => {
    const parts = text.split(/(\*\*[^*]+\*\*)/g)
    
    return parts.map((part, index) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return <strong key={index} style={{ fontWeight: '700', color: '#2d3748' }}>{part.slice(2, -2)}</strong>
      }
      return <span key={index}>{part}</span>
    })
  }

  const formatCurrency = (value) => {
    return `₹${parseFloat(value).toLocaleString('en-IN', { maximumFractionDigits: 0 })}`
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
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <button className="btn btn-icon" onClick={() => navigate('/portfolios')}>
            <ArrowLeft size={20} />
          </button>
          <h1 className="page-title">{portfolio.clientName}</h1>
        </div>
        <div style={{ display: 'flex', gap: '12px' }}>
          {(portfolio.aiAnalysis || portfolio.quarterlyReport) && (
            <button className="btn btn-success" onClick={handleExportPDF}>
              <Download size={18} />
              Export PDF
            </button>
          )}
          <button className="btn btn-danger" onClick={handleDelete}>
            <Trash2 size={18} />
            Delete
          </button>
        </div>
      </div>

      {/* Portfolio Summary */}
      <div className="card">
        <h2 className="card-title">Portfolio Summary</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', marginTop: '16px' }}>
          <div>
            <div style={{ fontSize: '0.85rem', color: '#718096', marginBottom: '4px' }}>Total Value</div>
            <div style={{ fontSize: '1.5rem', fontWeight: '700', color: '#667eea' }}>
              {formatCurrency(portfolio.totalValue)}
            </div>
          </div>
          <div>
            <div style={{ fontSize: '0.85rem', color: '#718096', marginBottom: '4px' }}>Risk Profile</div>
            <div style={{ fontSize: '1.25rem', fontWeight: '600' }}>{portfolio.riskProfile}</div>
          </div>
          <div>
            <div style={{ fontSize: '0.85rem', color: '#718096', marginBottom: '4px' }}>Holdings</div>
            <div style={{ fontSize: '1.25rem', fontWeight: '600' }}>{holdings.length}</div>
          </div>
          <div>
            <div style={{ fontSize: '0.85rem', color: '#718096', marginBottom: '4px' }}>Analyzed</div>
            <div style={{ fontSize: '1.25rem', fontWeight: '600' }}>
              {new Date(portfolio.analyzedAt).toLocaleDateString('en-IN')}
            </div>
          </div>
        </div>
      </div>

      {/* Holdings */}
      {holdings.length > 0 && (
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Holdings</h2>
            <button
              className="btn btn-secondary btn-sm"
              onClick={addHolding}
              type="button"
            >
              <Plus size={16} />
              Add Holding
            </button>
          </div>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '16px' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid #e2e8f0', textAlign: 'left' }}>
                  <th style={{ padding: '12px 8px', fontWeight: '600', color: '#4a5568' }}>Asset</th>
                  <th style={{ padding: '12px 8px', fontWeight: '600', color: '#4a5568' }}>Type</th>
                  <th style={{ padding: '12px 8px', fontWeight: '600', color: '#4a5568' }}>Quantity</th>
                  <th style={{ padding: '12px 8px', fontWeight: '600', color: '#4a5568' }}>Price</th>
                  <th style={{ padding: '12px 8px', fontWeight: '600', color: '#4a5568' }}>Invested</th>
                  <th style={{ padding: '12px 8px', fontWeight: '600', color: '#4a5568' }}>Current Value</th>
                  <th style={{ padding: '12px 8px', fontWeight: '600', color: '#4a5568' }}>Return</th>
                  <th style={{ padding: '12px 8px', fontWeight: '600', color: '#4a5568' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {holdings.map((holding, index) => (
                  <tr key={index} style={{ borderBottom: '1px solid #e2e8f0' }}>
                    <td style={{ padding: '12px 8px', fontWeight: '500' }}>{holding.assetName}</td>
                    <td style={{ padding: '12px 8px' }}>{holding.assetType}</td>
                    <td style={{ padding: '12px 8px' }}>{holding.quantity}</td>
                    <td style={{ padding: '12px 8px' }}>{formatCurrency(holding.currentPrice)}</td>
                    <td style={{ padding: '12px 8px' }}>{formatCurrency(holding.investedAmount)}</td>
                    <td style={{ padding: '12px 8px', fontWeight: '600' }}>{formatCurrency(holding.currentValue)}</td>
                    <td style={{ 
                      padding: '12px 8px', 
                      fontWeight: '600',
                      color: holding.returnPercentage >= 0 ? '#48bb78' : '#fc8181'
                    }}>
                      {holding.returnPercentage}%
                    </td>
                    <td style={{ padding: '12px 8px' }}>
                          <div style={{ display: 'flex', gap: '8px' }}>
                            <button
                              className="btn btn-secondary btn-sm"
                              onClick={() => openEditModal(holding, index)}
                            >
                              <Edit size={16} />
                              Edit
                            </button>
                            <button
                              className="btn btn-danger btn-sm btn-icon"
                              onClick={async () => {
                                if (!window.confirm('Delete this holding?')) return
                                const updated = holdings.filter((_, i) => i !== index)
                                setHoldings(updated)
                                try {
                                  await api.updatePortfolio(id, { holdingsJson: JSON.stringify(updated) })
                                  toast.success('Holding deleted')
                                } catch (err) {
                                  toast.error('Failed to delete holding on server')
                                  console.error(err)
                                }
                              }}
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tabs Section */}
      <div className="card">
        <div className="tabs-header">
          <button
            className={`tab-button ${activeTab === 'chart' ? 'active' : ''}`}
            onClick={() => setActiveTab('chart')}
          >
            Charts
          </button>
          <button
            className={`tab-button ${activeTab === 'aiAnalysis' ? 'active' : ''}`}
            onClick={() => setActiveTab('aiAnalysis')}
          >
            AI Analysis
          </button>
          <button
            className={`tab-button ${activeTab === 'quarterlyReport' ? 'active' : ''}`}
            onClick={() => setActiveTab('quarterlyReport')}
          >
            Quarterly Report
          </button>
        </div>

        {/* Chart Tab */}
        {activeTab === 'chart' && holdings.length > 0 && holdings.some(h => parseFloat(h.currentValue) > 0) && (
          <div style={{ padding: '24px' }}>
            <PortfolioChart holdings={holdings} />
          </div>
        )}

        {/* AI Analysis Tab */}
        {activeTab === 'aiAnalysis' && (
          <div>
            <div style={{ padding: '24px', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ fontSize: '0.9rem', color: '#718096' }}>
                {portfolio.aiAnalysis ? 'Last analyzed: ' + new Date(portfolio.updatedAt || portfolio.analyzedAt).toLocaleDateString('en-IN') : 'No analysis yet'}
              </div>
              <button
                className="btn btn-primary btn-sm"
                onClick={handleAnalyzePortfolio}
                disabled={analyzing}
              >
                <Zap size={16} />
                {analyzing ? 'Analyzing...' : 'Analyze Portfolio'}
              </button>
            </div>

            {portfolio.aiAnalysis && (
              <div style={{ padding: '24px' }}>
                <div className="analysis-text">
                  {formatAnalysisText(portfolio.aiAnalysis)}
                </div>
              </div>
            )}

            {!portfolio.aiAnalysis && (
              <div style={{ padding: '24px', textAlign: 'center', color: '#718096' }}>
                <p>No analysis available. Click the "Analyze Portfolio" button to generate AI-powered insights.</p>
              </div>
            )}
          </div>
        )}

        {/* Quarterly Report Tab */}
        {activeTab === 'quarterlyReport' && (
          <div>
            {portfolio.quarterlyReport && (
              <div style={{ padding: '24px' }}>
                <div className="report-text">
                  {formatAnalysisText(portfolio.quarterlyReport)}
                </div>
              </div>
            )}

            {!portfolio.quarterlyReport && (
              <div style={{ padding: '24px', textAlign: 'center', color: '#718096' }}>
                <p>No quarterly report available</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Edit Holding Modal */}
      {editingHolding !== null && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h2 className="modal-title">Edit Holding</h2>
              <button 
                className="btn btn-icon" 
                onClick={closeEditModal}
                style={{ padding: '4px' }}
              >
                <X size={24} />
              </button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label className="form-label">Asset Name</label>
                <input
                  type="text"
                  className="form-input"
                  value={editedData.assetName || ''}
                  onChange={(e) => handleEditFieldChange('assetName', e.target.value)}
                  placeholder="e.g., Reliance Industries"
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Asset Type</label>
                  <select
                    className="form-input"
                    value={editedData.assetType || ''}
                    onChange={(e) => handleEditFieldChange('assetType', e.target.value)}
                  >
                    <option value="Equity">Equity</option>
                    <option value="Bond">Bond</option>
                    <option value="MutualFund">Mutual Fund</option>
                    <option value="Commodity">Commodity</option>
                    <option value="RealEstate">Real Estate</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Quantity</label>
                  <input
                    type="number"
                    className="form-input"
                    value={editedData.quantity || ''}
                    onChange={(e) => handleEditFieldChange('quantity', e.target.value)}
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Current Price (₹)</label>
                  <input
                    type="number"
                    className="form-input"
                    value={editedData.currentPrice || ''}
                    onChange={(e) => handleEditFieldChange('currentPrice', e.target.value)}
                    step="0.01"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Invested Amount (₹)</label>
                  <input
                    type="number"
                    className="form-input"
                    value={editedData.investedAmount || ''}
                    onChange={(e) => handleEditFieldChange('investedAmount', e.target.value)}
                    step="0.01"
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Current Value (₹)</label>
                  <input
                    type="number"
                    className="form-input"
                    value={editedData.currentValue || ''}
                    onChange={(e) => handleEditFieldChange('currentValue', e.target.value)}
                    step="0.01"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Return (%)</label>
                  <input
                    type="number"
                    className="form-input"
                    value={editedData.returnPercentage || ''}
                    onChange={(e) => handleEditFieldChange('returnPercentage', e.target.value)}
                    step="0.01"
                  />
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button 
                className="btn btn-secondary"
                onClick={closeEditModal}
              >
                Cancel
              </button>
              <button 
                className="btn btn-primary"
                onClick={handleSaveHolding}
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  )
}

export default PortfolioDetail
