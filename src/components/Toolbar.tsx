import { useStore } from '../store'

interface Props {
  onAddNode: () => void
}

export default function Toolbar({ onAddNode }: Props) {
  const { nodes, edges, clearBoard } = useStore()

  return (
    <div style={{
      position: 'fixed', top: 12, left: '50%', transform: 'translateX(-50%)',
      zIndex: 20, display: 'flex', gap: 8, alignItems: 'center',
      background: 'rgba(15,23,42,0.92)', backdropFilter: 'blur(8px)',
      border: '1px solid #1e293b', borderRadius: 10, padding: '8px 14px',
      boxShadow: '0 4px 20px rgba(0,0,0,0.4)',
    }}>
      <div style={{ fontWeight: 700, color: '#a5b4fc', fontSize: '0.9rem', marginRight: 8, letterSpacing: -0.5 }}>
        🕵️ Clue Board
      </div>

      <button onClick={onAddNode} style={btnStyle('#1e3a5f', '#60a5fa')}>
        + Add Clue
      </button>

      <div style={{ color: '#334155', fontSize: '0.75rem' }}>
        {nodes.length} nodes · {edges.length} connections
      </div>

      <button
        onClick={() => { if (confirm('Clear the entire board?')) clearBoard() }}
        style={btnStyle('#1e1e2e', '#64748b')}
      >
        Clear
      </button>

      <div style={{ color: '#334155', fontSize: '0.72rem', marginLeft: 4 }}>
        Double-click canvas to add · Drag handles to connect
      </div>
    </div>
  )
}

function btnStyle(bg: string, color: string): React.CSSProperties {
  return {
    background: bg, border: 'none', color, borderRadius: 6,
    padding: '5px 12px', cursor: 'pointer', fontSize: '0.78rem', fontWeight: 600,
  }
}
