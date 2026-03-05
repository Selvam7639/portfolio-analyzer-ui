export const validatePortfolio = (clientName, holdings) => {
  const errors = []

  // Validate client name
  if (!clientName || clientName.trim().length === 0) {
    errors.push('Client name is required')
  } else if (clientName.trim().length < 3) {
    errors.push('Client name must be at least 3 characters')
  }

  // Validate holdings
  if (!holdings || holdings.length === 0) {
    errors.push('At least one holding is required')
  } else {
    holdings.forEach((holding, index) => {
      const holdingNum = index + 1

      // Asset name validation
      if (!holding.assetName || holding.assetName.trim().length === 0) {
        errors.push(`Holding #${holdingNum}: Asset name is required`)
      }

      // Quantity validation
      const qty = parseFloat(holding.quantity)
      if (isNaN(qty) || qty <= 0) {
        errors.push(`Holding #${holdingNum}: Quantity must be greater than 0`)
      }

      // Current price validation
      const price = parseFloat(holding.currentPrice)
      if (isNaN(price) || price <= 0) {
        errors.push(`Holding #${holdingNum}: Current price must be greater than 0`)
      }

      // Invested amount validation
      const invested = parseFloat(holding.investedAmount)
      if (isNaN(invested) || invested <= 0) {
        errors.push(`Holding #${holdingNum}: Invested amount must be greater than 0`)
      }

      // Current value validation
      const current = parseFloat(holding.currentValue)
      if (isNaN(current) || current < 0) {
        errors.push(`Holding #${holdingNum}: Current value cannot be negative`)
      }
    })
  }

  return {
    isValid: errors.length === 0,
    errors
  }
}

export const formatValidationErrors = (errors) => {
  if (errors.length === 0) return ''
  
  if (errors.length === 1) return errors[0]
  
  return `Please fix the following issues:\n${errors.map((err, i) => `${i + 1}. ${err}`).join('\n')}`
}
