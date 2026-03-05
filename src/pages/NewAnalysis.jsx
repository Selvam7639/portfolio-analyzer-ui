import { useState, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { toast } from 'react-toastify'
import api from '../services/api'
import Layout from '../components/Layout'
import PortfolioForm from '../components/PortfolioForm'
import AnalysisResults from '../components/AnalysisResults'
import { ArrowLeft, Save, RefreshCw } from 'lucide-react'

const NewAnalysis = () => {
  // loading will hold either 'analyze', 'report', or null
  const [loading, setLoading] = useState(null)
  const [analysisResult, setAnalysisResult] = useState(null)
  const [reportResult, setReportResult] = useState(null)
  const [currentPortfolio, setCurrentPortfolio] = useState(null)
  const [editMode, setEditMode] = useState(false)
  const [portfolioId, setPortfolioId] = useState(null)
  const [activeTab, setActiveTab] = useState('form')
  const navigate = useNavigate()
  const location = useLocation()

  useEffect(() => {
    // Check if we're in edit mode
    if (location.state?.editMode && location.state?.portfolio) {
      setEditMode(true)
      setPortfolioId(location.state.portfolioId)
      setCurrentPortfolio(location.state.portfolio)
      
      // If there was analysis/report, set them too
      if (location.state.aiAnalysis) {
        setAnalysisResult({ summary: location.state.aiAnalysis })
      }
      if (location.state.quarterlyReport) {
        setReportResult(location.state.quarterlyReport)
      }
    }
  }, [location])

  const handleAnalyze = async (portfolioData) => {
    setLoading('analyze')
    setCurrentPortfolio(portfolioData)
    setActiveTab('aiAnalysis') // Switch to AI Analysis tab

    try {
      const response = await api.analyzePortfolio(portfolioData)
      setAnalysisResult(response.data)
      toast.success('✅ Portfolio analyzed successfully!')
    } catch (error) {
      // Don't show error toast for 401/403 (auth errors) - they're handled by redirect
      if (error.response && error.response.status !== 401 && error.response.status !== 403) {
        toast.error('❌ Analysis failed: ' + (error.response?.data?.errorMessage || error.message))
      }
      console.error('Analysis error:', error)
    } finally {
      setLoading(null)
    }
  }

  const handleGenerateReport = async (portfolioData) => {
    setLoading('report')
    setCurrentPortfolio(portfolioData)
    setActiveTab('quarterlyReport') // Switch to Quarterly Report tab

    try {
      const response = await api.generateReport(portfolioData)
      setReportResult(response.data)
      toast.success('✅ Report generated successfully!')
    } catch (error) {
      // Don't show error toast for 401/403 (auth errors) - they're handled by redirect
      if (error.response && error.response.status !== 401 && error.response.status !== 403) {
        toast.error('❌ Report generation failed: ' + (error.message || 'Unknown error'))
      }
      console.error('Report error:', error)
    } finally {
      setLoading(null)
    }
  }

  const handleSave = async () => {
    if (!currentPortfolio) {
      toast.warning('⚠️ Please analyze or generate a report first')
      return
    }

    setLoading(true)

    try {
      if (editMode && portfolioId) {
        // Update existing portfolio
        await api.updatePortfolio(portfolioId, {
          portfolioData: currentPortfolio,
          aiAnalysis: analysisResult?.summary || null,
          quarterlyReport: reportResult || null
        })
        toast.success('💾 Portfolio updated successfully!')
        navigate(`/portfolios/${portfolioId}`)
      } else {
        // Save new portfolio
        const res = await api.savePortfolio(
          currentPortfolio,
          analysisResult?.summary || null,
          reportResult || null
        )
        toast.success('💾 Portfolio saved successfully!')
        const newId = res?.data?.id || res?.data?._id || res?.data?.portfolio?.id || res?.data?.portfolio?._id
        if (newId) {
          navigate(`/portfolios/${newId}`)
        } else {
          navigate('/portfolios')
        }
      }
    } catch (error) {
      // Don't show error toast for 401/403 (auth errors) - they're handled by redirect
      if (error.response && error.response.status !== 401 && error.response.status !== 403) {
        toast.error('❌ Failed to save portfolio: ' + (error.response?.data || error.message))
      }
      console.error('Save error:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Layout>
      <div className="top-bar">
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <button className="btn btn-icon" onClick={() => navigate('/portfolios')}>
            <ArrowLeft size={20} />
          </button>
          <h1 className="page-title">
            {editMode ? 'Edit Portfolio' : 'New Portfolio Analysis'}
          </h1>
        </div>
        
        <div style={{ display: 'flex', gap: '12px' }}>
          {(analysisResult || reportResult || editMode) && (
            <button 
              className="btn btn-success" 
              onClick={handleSave}
              disabled={loading}
            >
              {editMode ? (
                <>
                  <RefreshCw size={18} />
                  Update
                </>
              ) : (
                <>
                  <Save size={18} />
                  Save
                </>
              )}
            </button>
          )}
        </div>
      </div>

      {/* Tabs Section - Always Show */}
      <div className="card">
        <div className="tabs-header">
          <button
            className={`tab-button ${activeTab === 'form' ? 'active' : ''}`}
            onClick={() => setActiveTab('form')}
          >
            Portfolio Form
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

        {/* Form Tab - With buttons (always mounted to preserve state) */}
        <div style={{ padding: '24px', display: activeTab === 'form' ? 'block' : 'none' }}>
          <PortfolioForm 
            onAnalyze={handleAnalyze}
            onGenerateReport={handleGenerateReport}
            loading={loading}
            initialData={editMode ? currentPortfolio : null}
            showButtons={true}
            onFormChange={setCurrentPortfolio}
          />
        </div>

        {/* Analysis Tab - No form, just results */}
        {activeTab === 'aiAnalysis' && (
          <AnalysisResults
            loading={loading}
            analysisResult={analysisResult}
            reportResult={null}
            portfolioData={currentPortfolio}
            tab="analysis"
            onAnalyze={handleAnalyze}
            initialData={editMode ? currentPortfolio : null}
          />
        )}

        {/* Report Tab - No form, just results */}
        {activeTab === 'quarterlyReport' && (
          <AnalysisResults
            loading={loading}
            analysisResult={null}
            reportResult={reportResult}
            portfolioData={currentPortfolio}
            tab="report"
            onGenerateReport={handleGenerateReport}
            initialData={editMode ? currentPortfolio : null}
          />
        )}
      </div>
    </Layout>
  )
}

export default NewAnalysis
