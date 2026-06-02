'use client'

import { useState, useRef, useEffect } from 'react'
import { HealthData } from '@/lib/types'

const CHIPS = [
  'What patterns connect my conditions?',
  'What should I ask my doctor?',
  'Summarise my health status',
  'What follow-ups are most urgent?',
  'Am I on the right medications?',
]

function buildPrompt(data: HealthData, userName: string): string {
  return `You are a personal health advisor AI for ${userName}. Use all available data to give specific, personalised advice.

CONDITIONS: ${data.conditions.join('; ') || 'None logged yet'}

DIAGNOSES:
${data.diagnoses.length ? data.diagnoses.map(d => `[${d.date}] ${d.name} (${d.type}, ${d.status}) — ${d.notes}`).join('\n') : 'None logged yet'}

MEDICATIONS:
${data.medications.length ? data.medications.map(m => `${m.name} ${m.dose}, ${m.frequency} [${m.status}] — ${m.reason}`).join('\n') : 'None logged yet'}

VITALS (oldest to newest):
${data.vitals.length ? data.vitals.map(v => `${v.date}: BP ${v.bp}, Wt ${v.weight}kg, BMI ${v.bmi}, Waist ${v.waist}cm, Pulse ${v.pulse}${v.glucose ? `, Glucose ${v.glucose}mmol/L` : ''}`).join('\n') : 'No vitals yet'}

VISITS:
${data.visits.length ? data.visits.map(v => `[${v.date}] ${v.doctor} (${v.specialty}): ${v.notes}`).join('\n') : 'No visits yet'}

UPLOADED REPORTS:
${data.reports.length ? data.reports.map(r => `=== ${r.name} ===\n${r.full_text || r.summary}${r.follow_up ? `\nFollow-up: ${r.follow_up}` : ''}`).join('\n\n') : 'No reports uploaded yet'}

Role: Identify patterns across all data, highlight meaningful changes, suggest specific questions for specialists, flag outstanding actions. Plain language, bullet points. Always clarify you are not a substitute for medical advice.`
}

interface Message { role: 'user' | 'assistant'; text: string }

export default function AIAdvisor({ data, userName }: { data: HealthData; userName: string }) {
  const [messages, setMessages] = useState<Message[]>([{
    role: 'assistant',
    text: `Hello${userName ? `, ${userName}` : ''}! I have access to your full health record — ${data.vitals.length} vitals readings, ${data.diagnoses.length} diagnoses, ${data.medications.length} medications, and ${data.reports.length} uploaded reports. What would you like to explore?`
  }])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [messages, loading])

  async function send(override?: string) {
    const msg = override || input.trim()
    if (!msg || loading) return
    setInput('')
    const next: Message[] = [...messages, { role: 'user', text: msg }]
    setMessages(next)
    setLoading(true)
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'claude-haiku-4-5-20251001',
          max_tokens: 1000,
          system: buildPrompt(data, userName),
          messages: next.map(m => ({ role: m.role, content: m.text })),
        }),
      })
      const json = await res.json()
      const reply = json.content?.find((b: { type: string }) => b.type === 'text')?.text ?? 'Sorry, no response.'
      setMessages(prev => [...prev, { role: 'assistant', text: reply }])
    } catch {
      setMessages(prev => [...prev, { role: 'assistant', text: 'Connection error. Please try again.' }])
    }
    setLoading(false)
  }

  const init = userName ? userName[0].toUpperCase() : 'U'

  return (
    <div className="chat-wrap">
      <div className="chat-context">
        🔒 {data.reports.length} reports · {data.vitals.length} vitals · {data.diagnoses.length} diagnoses · {data.medications.length} medications · {data.visits.length} visits in context.
      </div>

      <div className="chat-messages">
        {messages.map((m, i) => (
          <div key={i} className={`msg ${m.role === 'user' ? 'user' : ''}`}>
            <div className={`msg-avatar ${m.role === 'assistant' ? 'ai' : 'user'}`}>
              {m.role === 'assistant' ? '✦' : init}
            </div>
            <div className={`bubble ${m.role === 'assistant' ? 'ai' : 'user'}`}>{m.text}</div>
          </div>
        ))}
        {loading && (
          <div className="msg">
            <div className="msg-avatar ai">✦</div>
            <div className="bubble ai" style={{ color: 'var(--muted)' }}>Reviewing your record…</div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      <div className="chips">
        {CHIPS.map(s => (
          <button key={s} className="chip" onClick={() => send(s)}>{s}</button>
        ))}
      </div>

      <div className="chat-row">
        <textarea
          className="chat-input"
          rows={2}
          placeholder="Ask about any condition, medication, visit or trend…"
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send() } }}
        />
        <button className="btn-primary" onClick={() => send()} disabled={loading || !input.trim()}>
          Send
        </button>
      </div>
    </div>
  )
}
