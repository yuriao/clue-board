import { useCallback } from 'react'
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  type NodeChange,
  type EdgeChange,
  type Connection,
  type Edge,
} from '@xyflow/react'
import '@xyflow/react/dist/style.css'

import { useStore } from './store'
import ClueNode from './components/ClueNode'
import InsightPanel from './components/InsightPanel'
import Toolbar from './components/Toolbar'
import './index.css'

const nodeTypes = { clue: ClueNode }

export default function App() {
  const {
    nodes, edges,
    setNodes, setEdges,
    addClueNode, connectNodes,
    updateEdgeLabel,
  } = useStore()

  const onNodesChange = useCallback(
    (changes: NodeChange[]) => setNodes(changes),
    [setNodes]
  )
  const onEdgesChange = useCallback(
    (changes: EdgeChange[]) => setEdges(changes),
    [setEdges]
  )
  const onConnect = useCallback(
    (connection: Connection) => connectNodes(connection),
    [connectNodes]
  )

  const onDoubleClick = useCallback(
    (event: React.MouseEvent) => {
      // Only create node if clicking on the canvas background
      const target = event.target as HTMLElement
      if (!target.classList.contains('react-flow__pane')) return
      const bounds = (event.currentTarget as HTMLElement).getBoundingClientRect()
      addClueNode({ x: event.clientX - bounds.left - 80, y: event.clientY - bounds.top - 40 })
    },
    [addClueNode]
  )

  const onEdgeDoubleClick = useCallback(
    (_: React.MouseEvent, edge: Edge) => {
      const label = prompt('Connection label:', String(edge.label ?? ''))
      if (label !== null) updateEdgeLabel(edge.id, label)
    },
    [updateEdgeLabel]
  )

  const onAddNodeBtn = useCallback(() => {
    addClueNode({ x: 200 + Math.random() * 300, y: 150 + Math.random() * 200 })
  }, [addClueNode])

  return (
    <div style={{ width: '100vw', height: '100vh', background: '#0a0f1e' }}>
      <Toolbar onAddNode={onAddNodeBtn} />

      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onDoubleClick={onDoubleClick}
        onEdgeDoubleClick={onEdgeDoubleClick}
        deleteKeyCode="Delete"
        fitView
        style={{ background: '#0a0f1e' }}
        defaultEdgeOptions={{
          style: { strokeWidth: 2, stroke: '#475569' },
          markerEnd: { type: 'arrowclosed' as any, color: '#475569' },
        }}
      >
        <Background color="#1e293b" gap={24} size={1} />
        <Controls style={{ background: '#1e293b', border: '1px solid #334155' }} />
        <MiniMap
          style={{ background: '#0f172a', border: '1px solid #1e293b' }}
          nodeColor={(n) => {
            const d = n.data as any
            const map: Record<string, string> = {
              yellow: '#eab308', red: '#ef4444', blue: '#3b82f6',
              green: '#22c55e', purple: '#a855f7', orange: '#f97316', gray: '#94a3b8',
            }
            return map[d?.color] ?? '#94a3b8'
          }}
        />
      </ReactFlow>

      <InsightPanel />
    </div>
  )
}
