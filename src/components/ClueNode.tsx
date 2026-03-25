import { useState, useRef } from 'react'
import { Handle, Position, type NodeProps } from '@xyflow/react'
import { useStore } from '../store'
import type { ClueNodeData, ClueColor } from '../types'

const COLOR_MAP: Record<ClueColor, { bg: string; border: string; text: string }> = {
  yellow:  { bg: '#fef9c3', border: '#eab308', text: '#713f12' },
  red:     { bg: '#fee2e2', border: '#ef4444', text: '#7f1d1d' },
  blue:    { bg: '#dbeafe', border: '#3b82f6', text: '#1e3a5f' },
  green:   { bg: '#dcfce7', border: '#22c55e', text: '#14532d' },
  purple:  { bg: '#f3e8ff', border: '#a855f7', text: '#581c87' },
  orange:  { bg: '#ffedd5', border: '#f97316', text: '#7c2d12' },
  gray:    { bg: '#f1f5f9', border: '#94a3b8', text: '#1e293b' },
}

const COLORS: ClueColor[] = ['yellow','red','blue','green','purple','orange','gray']

export default function ClueNode({ id, data, selected }: NodeProps) {
  const clueData = data as ClueNodeData
  const { updateNode, deleteNode } = useStore()
  const [editing, setEditing] = useState(false)
  const [showNotes, setShowNotes] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const c = COLOR_MAP[clueData.color]

  const handleDoubleClick = () => {
    setEditing(true)
    setTimeout(() => inputRef.current?.select(), 10)
  }

  const stopEdit = () => setEditing(false)

  return (
    <div
      style={{
        background: c.bg,
        border: `2px solid ${selected ? '#6366f1' : c.border}`,
        borderRadius: 8,
        minWidth: 160,
        maxWidth: 220,
        boxShadow: selected
          ? '0 0 0 3px rgba(99,102,241,0.3)'
          : clueData.condensed
          ? '0 4px 20px rgba(0,0,0,0.25)'
          : '0 2px 8px rgba(0,0,0,0.12)',
        cursor: 'grab',
        fontSize: 13,
        position: 'relative',
      }}
    >
      {/* Condensed badge */}
      {clueData.condensed && (
        <div style={{ position: 'absolute', top: -10, right: 8, background: '#6366f1', color: '#fff', fontSize: 10, padding: '1px 6px', borderRadius: 10, fontWeight: 700 }}>
          CLUSTER
        </div>
      )}

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 4, padding: '8px 8px 4px', borderBottom: `1px solid ${c.border}40` }}>
        {/* Color picker dots */}
        <div style={{ display: 'flex', gap: 3, flexShrink: 0 }}>
          {COLORS.map((col) => (
            <div
              key={col}
              onClick={() => updateNode(id, { color: col })}
              style={{
                width: 8, height: 8, borderRadius: '50%',
                background: COLOR_MAP[col].border,
                cursor: 'pointer',
                outline: clueData.color === col ? `2px solid ${COLOR_MAP[col].border}` : 'none',
                outlineOffset: 1,
              }}
            />
          ))}
        </div>
        <button
          onClick={() => deleteNode(id)}
          style={{ marginLeft: 'auto', background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', fontSize: 12, lineHeight: 1, padding: '0 2px', flexShrink: 0 }}
        >✕</button>
      </div>

      {/* Label */}
      <div style={{ padding: '6px 10px' }} onDoubleClick={handleDoubleClick}>
        {editing ? (
          <input
            ref={inputRef}
            value={clueData.label}
            onChange={(e) => updateNode(id, { label: e.target.value })}
            onBlur={stopEdit}
            onKeyDown={(e) => e.key === 'Enter' && stopEdit()}
            autoFocus
            style={{
              width: '100%', border: 'none', background: 'transparent',
              fontWeight: 700, color: c.text, fontSize: 13, outline: 'none',
            }}
          />
        ) : (
          <div style={{ fontWeight: 700, color: c.text, wordBreak: 'break-word' }}>
            {clueData.label}
          </div>
        )}
      </div>

      {/* Notes toggle */}
      <div style={{ padding: '2px 10px 8px' }}>
        <button
          onClick={() => setShowNotes(!showNotes)}
          style={{ background: 'none', border: 'none', color: c.border, fontSize: 11, cursor: 'pointer', padding: 0 }}
        >
          {showNotes ? '▲ hide notes' : '▼ notes'}
        </button>
        {showNotes && (
          <textarea
            value={clueData.notes}
            onChange={(e) => updateNode(id, { notes: e.target.value })}
            placeholder="Add notes..."
            rows={3}
            style={{
              display: 'block', width: '100%', marginTop: 4, fontSize: 11,
              border: `1px solid ${c.border}60`, borderRadius: 4,
              background: 'rgba(255,255,255,0.6)', resize: 'vertical',
              padding: '4px 6px', color: c.text, fontFamily: 'inherit',
            }}
          />
        )}
      </div>

      {/* Handles */}
      <Handle type="target" position={Position.Top}    style={{ background: c.border, width: 10, height: 10 }} />
      <Handle type="source" position={Position.Bottom} style={{ background: c.border, width: 10, height: 10 }} />
      <Handle type="target" position={Position.Left}   style={{ background: c.border, width: 10, height: 10 }} />
      <Handle type="source" position={Position.Right}  style={{ background: c.border, width: 10, height: 10 }} />
    </div>
  )
}
