import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import {
  addEdge,
  applyNodeChanges,
  applyEdgeChanges,
  type Node,
  type Edge,
  type Connection,
  type NodeChange,
  type EdgeChange,
} from '@xyflow/react'
import type { ClueNodeData, InsightResult } from './types'

interface Store {
  nodes: Node<ClueNodeData>[]
  edges: Edge[]
  apiKey: string
  insights: InsightResult | null
  analyzing: boolean
  insightText: string

  setNodes: (changes: NodeChange[]) => void
  setEdges: (changes: EdgeChange[]) => void
  addClueNode: (position: { x: number; y: number }) => void
  updateNode: (id: string, data: Partial<ClueNodeData>) => void
  deleteNode: (id: string) => void
  connectNodes: (connection: Connection) => void
  updateEdgeLabel: (id: string, label: string) => void
  deleteEdge: (id: string) => void
  condenseNodes: (nodeIds: string[], label: string, summary: string) => void
  setApiKey: (key: string) => void
  setInsights: (r: InsightResult | null) => void
  setAnalyzing: (v: boolean) => void
  setInsightText: (t: string) => void
  clearBoard: () => void
}

const COLORS = ['yellow', 'red', 'blue', 'green', 'purple', 'orange', 'gray'] as const
let colorIdx = 0

export const useStore = create<Store>()(
  persist(
    (set, get) => ({
      nodes: [],
      edges: [],
      apiKey: '',
      insights: null,
      analyzing: false,
      insightText: '',

      setNodes: (changes) =>
        set((s) => ({ nodes: applyNodeChanges(changes, s.nodes) as Node<ClueNodeData>[] })),

      setEdges: (changes) =>
        set((s) => ({ edges: applyEdgeChanges(changes, s.edges) })),

      addClueNode: (position) => {
        const id = crypto.randomUUID()
        const color = COLORS[colorIdx++ % COLORS.length]
        const node: Node<ClueNodeData> = {
          id,
          type: 'clue',
          position,
          data: { label: 'New clue', color, notes: '' },
        }
        set((s) => ({ nodes: [...s.nodes, node] }))
      },

      updateNode: (id, data) =>
        set((s) => ({
          nodes: s.nodes.map((n) =>
            n.id === id ? { ...n, data: { ...n.data, ...data } } : n
          ),
        })),

      deleteNode: (id) =>
        set((s) => ({
          nodes: s.nodes.filter((n) => n.id !== id),
          edges: s.edges.filter((e) => e.source !== id && e.target !== id),
        })),

      connectNodes: (connection) =>
        set((s) => ({
          edges: addEdge(
            { ...connection, id: crypto.randomUUID(), label: '', markerEnd: { type: 'arrowclosed' as any }, style: { strokeWidth: 2 } },
            s.edges
          ),
        })),

      updateEdgeLabel: (id, label) =>
        set((s) => ({
          edges: s.edges.map((e) => (e.id === id ? { ...e, label } : e)),
        })),

      deleteEdge: (id) =>
        set((s) => ({ edges: s.edges.filter((e) => e.id !== id) })),

      condenseNodes: (nodeIds, label, summary) => {
        const { nodes, edges } = get()
        const targets = nodes.filter((n) => nodeIds.includes(n.id))
        if (!targets.length) return

        // Centroid position
        const cx = targets.reduce((s, n) => s + n.position.x, 0) / targets.length
        const cy = targets.reduce((s, n) => s + n.position.y, 0) / targets.length

        const newId = crypto.randomUUID()
        const condensedNode: Node<ClueNodeData> = {
          id: newId,
          type: 'clue',
          position: { x: cx, y: cy },
          data: {
            label,
            color: 'gray',
            notes: summary,
            condensed: true,
            condensedFrom: nodeIds,
            record: {},
          },
        }

        // Reconnect external edges to the new node
        const newEdges = edges
          .filter((e) => !(nodeIds.includes(e.source) && nodeIds.includes(e.target)))
          .map((e) => ({
            ...e,
            source: nodeIds.includes(e.source) ? newId : e.source,
            target: nodeIds.includes(e.target) ? newId : e.target,
          }))

        set({
          nodes: [...nodes.filter((n) => !nodeIds.includes(n.id)), condensedNode],
          edges: newEdges,
        })
      },

      setApiKey: (key) => set({ apiKey: key }),
      setInsights: (r) => set({ insights: r }),
      setAnalyzing: (v) => set({ analyzing: v }),
      setInsightText: (t) => set({ insightText: t }),
      clearBoard: () => set({ nodes: [], edges: [], insights: null, insightText: '' }),
    }),
    { name: 'clue-board-store' }
  )
)
