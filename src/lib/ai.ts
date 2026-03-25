import OpenAI from 'openai'
import type { Node, Edge } from '@xyflow/react'
import type { ClueNodeData, InsightResult } from '../types'

function buildGraphDescription(nodes: Node<ClueNodeData>[], edges: Edge[]): string {
  const nodeList = nodes.map((n) =>
    `- [${n.id.slice(0, 6)}] "${n.data.label}"${n.data.notes ? ` (notes: ${n.data.notes})` : ''}`
  ).join('\n')

  const edgeList = edges.map((e) => {
    const src = nodes.find((n) => n.id === e.source)?.data.label ?? e.source
    const tgt = nodes.find((n) => n.id === e.target)?.data.label ?? e.target
    return `- "${src}" → "${tgt}"${e.label ? ` [${e.label}]` : ''}`
  }).join('\n')

  return `NODES:\n${nodeList || '(none)'}\n\nCONNECTIONS:\n${edgeList || '(none)'}`
}

export async function analyzeBoard(
  nodes: Node<ClueNodeData>[],
  edges: Edge[],
  apiKey: string
): Promise<InsightResult> {
  const client = new OpenAI({ apiKey, dangerouslyAllowBrowser: true })
  const graph = buildGraphDescription(nodes, edges)

  const prompt = `You are analyzing a clue board (like a detective's investigation board).

Here is the current graph:
${graph}

Please analyze this board and return a JSON object with exactly this structure:
{
  "clusters": [
    {
      "nodeIds": ["id1", "id2"],
      "label": "Short cluster name",
      "summary": "One sentence about what these clues share"
    }
  ],
  "insights": [
    "Specific insight or hypothesis about the relationships",
    "Another insight"
  ],
  "anomalies": [
    "Node or connection that seems out of place or unexplained"
  ]
}

Use the 6-character node IDs shown in brackets. Identify 1-3 clusters of tightly related nodes. Generate 3-5 concrete insights or hypotheses. Note 1-2 anomalies or loose ends. Be specific and investigative in tone.

Return ONLY the JSON, no markdown fences.`

  const response = await client.chat.completions.create({
    model: 'gpt-4o',
    messages: [{ role: 'user', content: prompt }],
    temperature: 0.4,
    max_tokens: 1000,
  })

  const text = response.choices[0].message.content ?? '{}'
  return JSON.parse(text) as InsightResult
}

export async function generateInsightNarrative(
  nodes: Node<ClueNodeData>[],
  edges: Edge[],
  insights: InsightResult,
  apiKey: string
): Promise<string> {
  const client = new OpenAI({ apiKey, dangerouslyAllowBrowser: true })
  const graph = buildGraphDescription(nodes, edges)

  const prompt = `You are a detective analyst. Based on this clue board:

${graph}

Structured analysis:
- Clusters: ${insights.clusters.map((c) => c.label).join(', ')}
- Key insights: ${insights.insights.join(' | ')}
- Anomalies: ${insights.anomalies.join(' | ')}

Write a concise 3-4 paragraph detective's narrative report. Start with what the evidence suggests overall, then walk through the key connections, then highlight the most important anomaly or unknown. Use investigative language. Do not use bullet points — write in paragraphs.`

  const response = await client.chat.completions.create({
    model: 'gpt-4o',
    messages: [{ role: 'user', content: prompt }],
    temperature: 0.6,
    max_tokens: 600,
  })

  return response.choices[0].message.content ?? ''
}
