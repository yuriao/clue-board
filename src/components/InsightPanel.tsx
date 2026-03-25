import { useState } from 'react'
import { useStore } from '../store'
import { analyzeBoard, generateInsightNarrative } from '../lib/ai'

export default function InsightPanel() {
  const {
    nodes, edges, apiKey, insights, analyzing, insightText,
    setInsights, setAnalyzing, setInsightText, condenseNodes, setApiKey,
  } = useStore()
  const [open, setOpen] = useState(false)
  const [activeTab, setActiveTab] = useState<'insights'|'narrative'|'settings'>('insights')
  const [error, setError] = useState('')

  const runAnalysis = async () => {
    if (!apiKey) { setActiveTab('settings'); setOpen(true); return }
    if (nodes.length < 2) { setError('Add at least 2 clue nodes first.'); return }
    setError('')
    setAnalyzing(true)
    setOpen(true)
    setActiveTab('insights')
    try {
      const result = await analyzeBoard(nodes, edges, apiKey)
      setInsights(result)
      const narrative = await generateInsightNarrative(nodes, edges, result, apiKey)
      setInsightText(narrative)
    } catch (e: any) {
      setError(e.message ?? 'Analysis failed')
    } finally {
      setAnalyzing(false)
    }
  }

  const handleCondense = (cluster: { nodeIds: string[]; label: string; summary: string }) => {
    // Map 6-char ids back to full ids
    const fullIds = cluster.nodeIds.map((shortId) =>
      nodes.find((n) => n.id.startsWith(shortId))?.id ?? shortId
    ).filter((id) => nodes.some((n) => n.id === id))
    if (fullIds.length >= 2) condenseNodes(fullIds, cluster.label, cluster.summary)
  }

  const panelStyle: React.CSSProperties = {
    position: 'fixed', right: 0, top: 0, bottom: 0,
    width: open ? 340 : 0,
    background: '#0f172a',
    color: '#e2e8f0',
    transition: 'width 0.25s ease',
    overflow: 'hidden',
    display: 'flex',
    flexDirection: 'column',
    zIndex: 20,
    boxShadow: open ? '-4px 0 20px rgba(0,0,0,0.3)' : 'none',
  }

  return (
    <>
      {/* Toggle button */}
      <button
        onClick={() => setOpen(!open)}
        style={{
          position: 'fixed', right: open ? 344 : 4, top: '50%', transform: 'translateY(-50%)',
          zIndex: 30, background: '#6366f1', border: 'none', color: '#fff',
          borderRadius: '8px 0 0 8px', padding: '12px 6px', cursor: 'pointer',
          fontSize: 18, transition: 'right 0.25s ease', writingMode: 'vertical-rl',
          letterSpacing: 2, fontWeight: 700,
        }}
      >
        {open ? '›' : '‹ AI'}
      </button>

      <div style={panelStyle}>
        {/* Header */}
        <div style={{ padding: '16px 16px 0', borderBottom: '1px solid #1e293b', flexShrink: 0 }}>
          <div style={{ fontWeight: 700, fontSize: '0.95rem', marginBottom: 12, color: '#a5b4fc' }}>
            🔍 AI Analysis
          </div>
          <div style={{ display: 'flex', gap: 4, marginBottom: 0 }}>
            {(['insights','narrative','settings'] as const).map((t) => (
              <button key={t} onClick={() => setActiveTab(t)} style={{
                flex: 1, padding: '6px 4px', border: 'none', borderRadius: '4px 4px 0 0',
                background: activeTab === t ? '#1e293b' : 'transparent',
                color: activeTab === t ? '#a5b4fc' : '#64748b',
                cursor: 'pointer', fontSize: '0.72rem', fontWeight: 600, textTransform: 'capitalize',
              }}>{t}</button>
            ))}
          </div>
        </div>

        {/* Body */}
        <div style={{ flex: 1, overflowY: 'auto', padding: 16 }}>

          {/* Settings tab */}
          {activeTab === 'settings' && (
            <div>
              <div style={{ fontSize: '0.78rem', color: '#94a3b8', marginBottom: 8 }}>
                OpenAI API Key (stored locally, never sent anywhere except OpenAI)
              </div>
              <input
                type="password"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="sk-..."
                style={{
                  width: '100%', background: '#1e293b', border: '1px solid #334155',
                  color: '#e2e8f0', borderRadius: 6, padding: '8px 10px', fontSize: '0.82rem',
                  marginBottom: 8,
                }}
              />
              <div style={{ fontSize: '0.72rem', color: '#475569' }}>
                Get a key at platform.openai.com
              </div>
            </div>
          )}

          {/* Insights tab */}
          {activeTab === 'insights' && (
            <div>
              {error && <div style={{ color: '#f87171', fontSize: '0.78rem', marginBottom: 12 }}>{error}</div>}

              {analyzing && (
                <div style={{ color: '#94a3b8', fontSize: '0.82rem', textAlign: 'center', padding: '32px 0' }}>
                  <div style={{ fontSize: '1.5rem', marginBottom: 8 }}>🔍</div>
                  Analyzing connections...
                </div>
              )}

              {!analyzing && !insights && (
                <div style={{ color: '#64748b', fontSize: '0.82rem', textAlign: 'center', padding: '32px 0' }}>
                  Click Analyze to find patterns and insights in your board.
                </div>
              )}

              {!analyzing && insights && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

                  {/* Clusters */}
                  {insights.clusters.length > 0 && (
                    <div>
                      <div style={{ fontSize: '0.72rem', fontWeight: 700, color: '#6366f1', letterSpacing: 1, textTransform: 'uppercase', marginBottom: 8 }}>
                        Clusters
                      </div>
                      {insights.clusters.map((cl, i) => (
                        <div key={i} style={{ background: '#1e293b', borderRadius: 6, padding: 10, marginBottom: 8 }}>
                          <div style={{ fontWeight: 600, fontSize: '0.82rem', marginBottom: 4, color: '#a5b4fc' }}>{cl.label}</div>
                          <div style={{ fontSize: '0.76rem', color: '#94a3b8', marginBottom: 8, lineHeight: 1.5 }}>{cl.summary}</div>
                          <div style={{ fontSize: '0.7rem', color: '#475569', marginBottom: 6 }}>
                            {cl.nodeIds.length} nodes
                          </div>
                          {cl.nodeIds.length >= 2 && (
                            <button
                              onClick={() => handleCondense(cl)}
                              style={{
                                background: '#312e81', border: 'none', color: '#a5b4fc',
                                borderRadius: 4, padding: '4px 10px', fontSize: '0.72rem',
                                cursor: 'pointer', fontWeight: 600,
                              }}
                            >
                              ⬡ Condense into 1 node
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Insights */}
                  {insights.insights.length > 0 && (
                    <div>
                      <div style={{ fontSize: '0.72rem', fontWeight: 700, color: '#f59e0b', letterSpacing: 1, textTransform: 'uppercase', marginBottom: 8 }}>
                        Key Insights
                      </div>
                      {insights.insights.map((ins, i) => (
                        <div key={i} style={{ display: 'flex', gap: 8, marginBottom: 8, fontSize: '0.78rem', color: '#e2e8f0', lineHeight: 1.5 }}>
                          <span style={{ color: '#f59e0b', flexShrink: 0 }}>→</span>
                          <span>{ins}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Anomalies */}
                  {insights.anomalies.length > 0 && (
                    <div>
                      <div style={{ fontSize: '0.72rem', fontWeight: 700, color: '#ef4444', letterSpacing: 1, textTransform: 'uppercase', marginBottom: 8 }}>
                        Anomalies / Loose Ends
                      </div>
                      {insights.anomalies.map((a, i) => (
                        <div key={i} style={{ display: 'flex', gap: 8, marginBottom: 8, fontSize: '0.78rem', color: '#fca5a5', lineHeight: 1.5 }}>
                          <span style={{ flexShrink: 0 }}>⚠</span>
                          <span>{a}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Narrative tab */}
          {activeTab === 'narrative' && (
            <div>
              {!insightText && !analyzing && (
                <div style={{ color: '#64748b', fontSize: '0.82rem', textAlign: 'center', padding: '32px 0' }}>
                  Run analysis first to generate a narrative report.
                </div>
              )}
              {analyzing && (
                <div style={{ color: '#94a3b8', fontSize: '0.82rem', textAlign: 'center', padding: '32px 0' }}>
                  Writing narrative...
                </div>
              )}
              {insightText && (
                <div style={{ fontSize: '0.82rem', color: '#cbd5e1', lineHeight: 1.8, whiteSpace: 'pre-wrap' }}>
                  {insightText}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Analyze button */}
        <div style={{ padding: 16, borderTop: '1px solid #1e293b', flexShrink: 0 }}>
          <button
            onClick={runAnalysis}
            disabled={analyzing}
            style={{
              width: '100%', padding: '10px', border: 'none',
              background: analyzing ? '#312e81' : '#6366f1',
              color: '#fff', borderRadius: 6, cursor: analyzing ? 'not-allowed' : 'pointer',
              fontWeight: 700, fontSize: '0.85rem',
            }}
          >
            {analyzing ? '⏳ Analyzing...' : '🔍 Analyze Board'}
          </button>
        </div>
      </div>
    </>
  )
}
