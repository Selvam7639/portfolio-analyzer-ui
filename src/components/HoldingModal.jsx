import { useState, useEffect } from 'react'

const HoldingModal = ({ open, onClose, onSave, initial }) => {
  const [assetName, setAssetName] = useState(initial?.assetName || '')
  const [assetType, setAssetType] = useState(initial?.assetType || 'Equity')
  const [quantity, setQuantity] = useState(initial?.quantity || 0)
  const [currentPrice, setCurrentPrice] = useState(initial?.currentPrice || 0)
  const [investedAmount, setInvestedAmount] = useState(initial?.investedAmount || 0)

  useEffect(() => {
    if (open) {
      setAssetName(initial?.assetName || '')
      setAssetType(initial?.assetType || 'Equity')
      setQuantity(initial?.quantity || 0)
      setCurrentPrice(initial?.currentPrice || 0)
      setInvestedAmount(initial?.investedAmount || 0)
    }
  }, [open, initial])

  if (!open) return null

  const computedCurrentValue = (parseFloat(quantity || 0) * parseFloat(currentPrice || 0)).toFixed(2)
  const computedReturn = investedAmount > 0 ? (((parseFloat(computedCurrentValue) - parseFloat(investedAmount)) / parseFloat(investedAmount)) * 100).toFixed(2) : '0.00'

  const handleSave = () => {
    const holding = {
      assetName,
      assetType,
      quantity: parseInt(quantity, 10) || 0,
      currentPrice: parseFloat(currentPrice) || 0,
      investedAmount: parseFloat(investedAmount) || 0,
      currentValue: parseFloat(computedCurrentValue) || 0,
      returnPercentage: parseFloat(computedReturn) || 0
    }

    onSave(holding)
  }

  return (
    <div className="modal-overlay">
      <div className="modal">
        <div className="modal-header">
          <h3>Add Holding</h3>
          <button className="btn btn-ghost" onClick={onClose}>✖</button>
        </div>

        <div className="modal-body">
          <div className="form-group">
            <label className="form-label">Asset Name</label>
            <input value={assetName} onChange={(e) => setAssetName(e.target.value)} className="form-input" />
          </div>

          <div className="form-group">
            <label className="form-label">Asset Type</label>
            <select value={assetType} onChange={(e) => setAssetType(e.target.value)} className="form-input">
              <option value="Equity">Equity</option>
              <option value="Bond">Bond</option>
              <option value="MutualFund">Mutual Fund</option>
              <option value="Commodity">Commodity</option>
              <option value="RealEstate">Real Estate</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Quantity</label>
            <input type="number" value={quantity} onChange={(e) => setQuantity(e.target.value)} className="form-input" />
          </div>

          <div className="form-group">
            <label className="form-label">Current Price (₹)</label>
            <input type="number" step="0.01" value={currentPrice} onChange={(e) => setCurrentPrice(e.target.value)} className="form-input" />
          </div>

          <div className="form-group">
            <label className="form-label">Invested Amount (₹)</label>
            <input type="number" step="0.01" value={investedAmount} onChange={(e) => setInvestedAmount(e.target.value)} className="form-input" />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Current Value (computed)</label>
              <input value={computedCurrentValue} readOnly className="form-input" />
            </div>
            <div className="form-group">
              <label className="form-label">Return (%)</label>
              <input value={computedReturn} readOnly className="form-input" />
            </div>
          </div>
        </div>

        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={handleSave}>Save Holding</button>
        </div>
      </div>
    </div>
  )
}

export default HoldingModal
