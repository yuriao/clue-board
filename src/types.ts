export type ClueColor = 'yellow' | 'red' | 'blue' | 'green' | 'purple' | 'orange' | 'gray'

export interface ClueNodeData extends Record<string, unknown> {
  label: string
  color: ClueColor
  notes: string
  imageUrl?: string
  condensed?: boolean
  condensedFrom?: string[]
}

export interface InsightResult {
  clusters: Array<{ nodeIds: string[]; label: string; summary: string }>
  insights: string[]
  anomalies: string[]
}
