import { Download, Zap } from 'lucide-react'
import { exportToPDF } from '../utils/pdfExport'
import { toast } from 'react-toastify'

const AnalysisResults = ({ 
  loading, 
  analysisResult, 
  reportResult, 
  portfolioData, 
  tab,
  onAnalyze,
  onGenerateReport,
  initialData
}) => {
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

  // show top-level loader only when current tab matches the action
  if ((tab === 'analysis' && loading === 'analyze') || (tab === 'report' && loading === 'report')) {
    const message = tab === 'analysis' ? 'Analyzing with AI...' : 'Generating report...';
    return (
      <div style={{ padding: '40px', textAlign: 'center' }}>
        <div className="spinner" style={{ margin: '0 auto' }}></div>
        <p style={{ marginTop: '16px', fontSize: '1.1rem' }}>{message}</p>
      </div>
    )
  }

  const handleExportPDF = () => {
    if (!portfolioData) {
      toast.error('Portfolio data not available')
      return
    }

    try {
      exportToPDF(portfolioData, analysisResult, reportResult)
      toast.success('PDF exported successfully!')
    } catch (error) {
      toast.error('Failed to export PDF')
      console.error(error)
    }
  }

  return (
    <div>
      {/* AI Analysis Tab Content */}
      {tab === 'analysis' && (
        <div>
          {/* Loading State */}
          {loading === 'analyze' && (
            <div style={{ padding: '60px 24px', textAlign: 'center' }}>
              <div className="spinner" style={{ margin: '0 auto', width: '50px', height: '50px' }}></div>
              <p style={{ marginTop: '24px', fontSize: '1.1rem', color: '#4a5568' }}>
                Analyzing portfolio with AI...
              </p>
            </div>
          )}

          {/* No Results State - Show Button */}
          {!loading && !analysisResult && (
            <div style={{ padding: '60px 24px', textAlign: 'center' }}>
              <p style={{ fontSize: '1rem', color: '#718096', marginBottom: '24px' }}>
                No analysis yet. Go to Portfolio Form tab to analyze your portfolio.
              </p>
              <button
                className="btn btn-primary"
                onClick={() => {
                  if (!portfolioData) {
                    toast.error('Please fill the form first')
                    return
                  }
                  onAnalyze(portfolioData)
                }}
                disabled={!portfolioData}
                style={{ padding: '12px 32px', fontSize: '1rem' }}
              >
                <Zap size={18} />
                Analyze Portfolio
              </button>
            </div>
          )}

          {/* Analysis Results */}
          {analysisResult && (
            <div>
              <div style={{ padding: '24px' }}>
                <div style={{ marginBottom: '24px', paddingBottom: '16px', borderBottom: '1px solid #e2e8f0' }}>
                  <h3 style={{ fontSize: '1.1rem', fontWeight: '600', margin: 0 }}>AI-Powered Analysis</h3>
                </div>
                <div className="analysis-text">
                  {formatAnalysisText(analysisResult.summary)}
                </div>
              </div>

              {/* Re-analyze Button */}
              <div style={{ padding: '24px', borderTop: '1px solid #e2e8f0', display: 'flex', justifyContent: 'center' }}>
                <button
                  className="btn btn-primary"
                  onClick={() => {
                    if (!portfolioData) {
                      toast.error('Please fill the form first')
                      return
                    }
                    onAnalyze(portfolioData)
                  }}
                  style={{ padding: '12px 32px', fontSize: '1rem' }}
                >
                  <Zap size={18} />
                  Regenerate Analysis
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Quarterly Report Tab Content */}
      {tab === 'report' && (
        <div>
          {/* Loading State */}
          {loading === 'report' && (
            <div style={{ padding: '60px 24px', textAlign: 'center' }}>
              <div className="spinner" style={{ margin: '0 auto', width: '50px', height: '50px' }}></div>
              <p style={{ marginTop: '24px', fontSize: '1.1rem', color: '#4a5568' }}>
                Generating report...
              </p>
            </div>
          )}

          {/* No Results State - Show Button */}
          {!loading && !reportResult && (
            <div style={{ padding: '60px 24px', textAlign: 'center' }}>
              <p style={{ fontSize: '1rem', color: '#718096', marginBottom: '24px' }}>
                No report yet. Go to Portfolio Form tab to generate a report.
              </p>
              <button
                className="btn btn-secondary"
                onClick={() => {
                  if (!portfolioData) {
                    toast.error('Please fill the form first')
                    return
                  }
                  onGenerateReport(portfolioData)
                }}
                disabled={!portfolioData}
                style={{ padding: '12px 32px', fontSize: '1rem' }}
              >
                📄 Generate Report
              </button>
            </div>
          )}

          {/* Report Results */}
          {reportResult && (
            <div>
              <div style={{ padding: '24px' }}>
                <div style={{ marginBottom: '24px', paddingBottom: '16px', borderBottom: '1px solid #e2e8f0' }}>
                  <h3 style={{ fontSize: '1.1rem', fontWeight: '600', margin: 0 }}>Quarterly Report</h3>
                </div>
                <div className="report-text">
                  {formatAnalysisText(reportResult)}
                </div>
              </div>

              {/* Re-generate and Export Buttons */}
              <div style={{ padding: '24px', borderTop: '1px solid #e2e8f0', display: 'flex', justifyContent: 'center', gap: '16px', flexWrap: 'wrap' }}>
                <button
                  className="btn btn-secondary"
                  onClick={() => {
                    if (!portfolioData) {
                      toast.error('Please fill the form first')
                      return
                    }
                    onGenerateReport(portfolioData)
                  }}
                  style={{ padding: '12px 32px', fontSize: '1rem' }}
                >
                  📄 Regenerate Report
                </button>
                <button 
                  className="btn btn-success"
                  onClick={handleExportPDF}
                  style={{ padding: '12px 32px', fontSize: '1rem' }}
                >
                  <Download size={18} />
                  Export as PDF
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default AnalysisResults
