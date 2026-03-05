import { useState, useEffect } from 'react'
import { toast } from 'react-toastify'
import { Plus, Trash2 } from 'lucide-react'
import PortfolioChart from './PortfolioChart'
import { validatePortfolio, formatValidationErrors } from '../utils/validation'
import HoldingModal from './HoldingModal'

const PortfolioForm = ({ onAnalyze, onGenerateReport, loading, initialData, showButtons = true, onFormChange }) => {
  // loading will be either 'analyze', 'report', or null
  const [clientName, setClientName] = useState(initialData?.clientName || '')
  const [riskProfile, setRiskProfile] = useState(initialData?.riskProfile || 'Moderate')
  // savedHoldings represents holdings that were added and saved individually
  const [savedHoldings, setSavedHoldings] = useState(initialData?.holdings || [])
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [modalInitial, setModalInitial] = useState(null)
  const [editingIndex, setEditingIndex] = useState(null)

  // Update form when initialData changes (edit mode)
  useEffect(() => {
    if (initialData) {
      setClientName(initialData.clientName)
      setRiskProfile(initialData.riskProfile)
      setSavedHoldings(initialData.holdings || [])
    }
  }, [initialData])

  // Notify parent when form changes (for tab persistence)
  useEffect(() => {
    if (onFormChange) {
      onFormChange({
        clientName,
        riskProfile,
        holdings: savedHoldings
      })
    }
  }, [clientName, riskProfile, savedHoldings, onFormChange])

  const openAddHoldingModal = () => {
    setModalInitial(null)
    setEditingIndex(null)
    setIsModalOpen(true)
  }

  const openEditHoldingModal = (holding, index) => {
    setModalInitial(holding)
    setEditingIndex(index)
    setIsModalOpen(true)
  }

  const removeHolding = (index) => {
    setSavedHoldings(savedHoldings.filter((_, i) => i !== index))
  }

  // Inline editing is not used for new-add flow; saved holdings are managed via modal

  const calculateTotalValue = () => {
    return savedHoldings.reduce((sum, h) => sum + parseFloat(h.currentValue || 0), 0).toFixed(2)
  }

  const handleSubmit = (action) => {
    // Validate form
    const validation = validatePortfolio(clientName, savedHoldings)
    
    if (!validation.isValid) {
      const errorMessage = formatValidationErrors(validation.errors)
      toast.error(errorMessage)
      return
    }

    const portfolioData = {
      clientName,
      totalValue: parseFloat(calculateTotalValue()),
      riskProfile,
      holdings: savedHoldings.map(h => ({
        ...h,
        quantity: parseInt(h.quantity, 10),
        currentPrice: parseFloat(h.currentPrice),
        investedAmount: parseFloat(h.investedAmount),
        currentValue: parseFloat(h.currentValue),
        returnPercentage: parseFloat(h.returnPercentage)
      }))
    }

    if (action === 'analyze') {
      onAnalyze(portfolioData)
    } else if (action === 'report') {
      onGenerateReport(portfolioData)
    }
  }

  return (
    <div>
      <div className="card">
        <h2 className="card-title">Client Information</h2>
        
        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Client Name</label>
            <input
              type="text"
              className="form-input"
              value={clientName}
              onChange={(e) => setClientName(e.target.value)}
              placeholder="Enter client name"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Risk Profile</label>
            <select
              className="form-input"
              value={riskProfile}
              onChange={(e) => setRiskProfile(e.target.value)}
            >
              <option value="Conservative">Conservative</option>
              <option value="Moderate">Moderate</option>
              <option value="Aggressive">Aggressive</option>
            </select>
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Total Portfolio Value: ₹{calculateTotalValue()}</label>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Holdings</h2>
          <button
            className="btn btn-secondary btn-sm"
            onClick={openAddHoldingModal}
            type="button"
          >
            <Plus size={16} />
            Add Holding
          </button>
        </div>
        
        <div className="holdings-list">
          {savedHoldings.length === 0 ? (
            <div style={{ padding: '12px', color: '#666' }}>No holdings added yet. Use "Add Holding" to add instruments.</div>
          ) : (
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
                  {savedHoldings.map((holding, index) => (
                    <tr key={index} style={{ borderBottom: '1px solid #e2e8f0' }}>
                      <td style={{ padding: '12px 8px', fontWeight: '500' }}>{holding.assetName}</td>
                      <td style={{ padding: '12px 8px' }}>{holding.assetType}</td>
                      <td style={{ padding: '12px 8px' }}>{holding.quantity}</td>
                      <td style={{ padding: '12px 8px' }}>₹{parseFloat(holding.currentPrice).toLocaleString('en-IN')}</td>
                      <td style={{ padding: '12px 8px' }}>₹{parseFloat(holding.investedAmount).toLocaleString('en-IN')}</td>
                      <td style={{ padding: '12px 8px', fontWeight: '600' }}>₹{parseFloat(holding.currentValue).toLocaleString('en-IN')}</td>
                      <td style={{ 
                        padding: '12px 8px', 
                        fontWeight: '600',
                        color: holding.returnPercentage >= 0 ? '#48bb78' : '#fc8181'
                      }}>
                        {holding.returnPercentage}%
                      </td>
                      <td style={{ padding: '12px 8px' }}>
                        <div style={{ display: 'flex', gap: '8px' }}>
                          <button className="btn btn-secondary btn-sm" onClick={() => openEditHoldingModal(holding, index)}>
                            <Trash2 style={{ display: 'none' }} />
                            Edit
                          </button>
                          <button className="btn btn-danger btn-sm btn-icon" onClick={() => {
                            if (!window.confirm('Delete this holding?')) return
                            setSavedHoldings(prev => prev.filter((_, i) => i !== index))
                          }}>
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <HoldingModal
          open={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          initial={modalInitial}
          onSave={(holding) => {
            if (editingIndex !== null && editingIndex !== undefined) {
              setSavedHoldings(prev => {
                const updated = [...prev]
                updated[editingIndex] = holding
                return updated
              })
            } else {
              setSavedHoldings(prev => [...prev, holding])
            }
            setIsModalOpen(false)
          }}
        />

        {showButtons && (
          <div style={{ marginTop: '32px', display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
            <button
              className="btn btn-primary"
              onClick={() => handleSubmit('analyze')}
              disabled={loading === 'analyze' || loading === 'report' || !clientName || savedHoldings.length === 0}
            >
              {loading === 'analyze' ? '⏳ Analyzing...' : '🤖 Analyze Portfolio'}
            </button>

            <button
              className="btn btn-secondary"
              onClick={() => handleSubmit('report')}
              disabled={loading === 'analyze' || loading === 'report' || !clientName || savedHoldings.length === 0}
            >
              {loading === 'report' ? '⏳ Generating...' : '📄 Generate Report'}
            </button>
          </div>
        )}
      </div>

      {/* Show charts if we have holdings with values */}
      {savedHoldings.length > 0 && savedHoldings.some(h => parseFloat(h.currentValue) > 0) && (
        <PortfolioChart holdings={savedHoldings} />
      )}
    </div>
  )
}

export default PortfolioForm
