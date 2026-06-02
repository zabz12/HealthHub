'use client'

import { useState, useCallback } from 'react'
import { Report, Visit, Vital } from '@/lib/types'

type Extracted = {
  summary: string
  fullText: string
  conditions: string[]
  category: string
  vitals: { bp?: string; weight?: number; bmi?: number; waist?: number; pulse?: number; glucose?: number }
  keyFindings: string[]
  followUp: string
  doctor: string
  date: string
  specialty: string
}

type Props = {
  onClose: () => void
  onSaveReport: (r: Omit<Report, 'id' | 'user_id' | 'created_at'>) => Promise<void>
  onSaveVisit: (v: Omit<Visit, 'id' | 'user_id' | 'created_at'>) => Promise<void>
  onSaveVital: (v: Omit<Vital, 'id' | 'user_id' | 'created_at'>) => Promise<void>
  onAddConditions: (conditions: string[]) => void
}

export default function UploadModal({ onClose, onSaveReport, onSaveVisit, onSaveVital, onAddConditions }: Props) {
  const [processing, setProcessing] = useState(false)
  const [flash, setFlash] = useState('')
  const [drag, setDrag] = useState(false)

  function toBase64(file: File): Promise<string> {
    return new Promise((res, rej) => {
      const fr = new FileReader()
      fr.onload = () => res((fr.result as string).split(',')[1])
      fr.onerror = () => rej(new Error('Read failed'))
      fr.readAsDataURL(file)
    })
  }

  async function extract(b64: string, mediaType: string): Promise<Extracted> {
    const prompt = `Parse this medical document. Return ONLY JSON (no markdown, no backticks):
{"summary":"2-3 sentence plain-language summary","fullText":"complete verbatim transcription of ALL clinical content — every lab value, measurement, finding, doctor comment and recommendation exactly as written","conditions":["list"],"category":"Cardiovascular|Metabolic|Renal|Gastrointestinal|Breast|Urology|Infectious|Ortho – Knee|Ortho – Spine|Eye|General Practice|Other","vitals":{"bp":"120/80 or null","weight":60,"bmi":24,"waist":70,"pulse":72,"glucose":5.4},"keyFindings":["list"],"followUp":"instructions","doctor":"name or empty","date":"YYYY-MM-DD or empty","specialty":"specialty"}`

    const isPDF = mediaType === 'application/pdf'
    const isImg = mediaType.startsWith('image/')
    const content: object[] = []
    if (isPDF) content.push({ type: 'document', source: { type: 'base64', media_type: 'application/pdf', data: b64 } })
    if (isImg) content.push({ type: 'image', source: { type: 'base64', media_type: mediaType, data: b64 } })
    content.push({ type: 'text', text: prompt })

    const res = await fetch('/api/upload', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content }),
    })
    const json = await res.json()
    const raw: string = json.content?.find((b: { type: string }) => b.type === 'text')?.text ?? '{}'
    try { return JSON.parse(raw.replace(/```json|```/g, '').trim()) }
    catch { return { summary: raw, fullText: raw, conditions: [], category: 'Other', vitals: {}, keyFindings: [], followUp: '', doctor: '', date: '', specialty: '' } }
  }

  const handleFiles = useCallback(async (files: FileList | null) => {
    if (!files?.length) return
    setProcessing(true)
    for (const file of Array.from(files)) {
      const mt = file.type || (file.name.endsWith('.pdf') ? 'application/pdf' : 'image/jpeg')
      try {
        const b64 = await toBase64(file)
        const ext = await extract(b64, mt)

        await onSaveReport({
          name: file.name,
          uploaded_at: new Date().toLocaleDateString('en-MY', { day: 'numeric', month: 'short', year: 'numeric' }),
          category: ext.category || 'Other',
          icon: mt === 'application/pdf' ? '📄' : '🖼️',
          summary: ext.summary || 'Report uploaded.',
          findings: ext.keyFindings || [],
          follow_up: ext.followUp || '',
          full_text: ext.fullText || '',
        })

        if (ext.conditions?.length) onAddConditions(ext.conditions)

        if (ext.doctor || ext.summary) {
          await onSaveVisit({
            date: ext.date || new Date().toISOString().slice(0, 10),
            doctor: ext.doctor || 'Unknown',
            hospital: '',
            specialty: ext.specialty || ext.category || 'General',
            category: ext.category || 'Other',
            diagnosis: '',
            notes: ext.summary + (ext.followUp ? ` Follow-up: ${ext.followUp}` : ''),
          })
        }

        if (ext.vitals && (ext.vitals.bp || ext.vitals.weight)) {
          await onSaveVital({
            date: (ext.date || new Date().toISOString().slice(0, 7)).slice(0, 7),
            bp: ext.vitals.bp || '',
            weight: ext.vitals.weight || null,
            bmi: ext.vitals.bmi || null,
            waist: ext.vitals.waist || null,
            pulse: ext.vitals.pulse || null,
            glucose: ext.vitals.glucose || null,
            temp: null, spo2: null,
            notes: '', source: `📄 ${file.name}`,
          })
        }
        setFlash(`✓ ${file.name} processed`)
      } catch (e) { console.error(e) }
    }
    setProcessing(false)
    setTimeout(onClose, 1200)
  }, [onSaveReport, onSaveVisit, onSaveVital, onAddConditions, onClose])

  return (
    <div className="modal-overlay open" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <button className="modal-close" onClick={onClose}>✕</button>
        <div className="modal-title">Upload Medical Report</div>
        <div className="modal-sub">PDF or image — AI reads it and updates all tabs automatically.</div>

        {flash && <div className="flash">{flash}</div>}

        <div
          className={`drop-zone ${drag ? 'drag' : ''}`}
          onDragOver={e => { e.preventDefault(); setDrag(true) }}
          onDragLeave={() => setDrag(false)}
          onDrop={e => { e.preventDefault(); setDrag(false); handleFiles(e.dataTransfer.files) }}
        >
          <input
            type="file"
            accept=".pdf,image/*"
            multiple
            style={{ position:'absolute',inset:0,opacity:0,cursor:'pointer',width:'100%',height:'100%' }}
            onChange={e => handleFiles(e.target.files)}
          />
          <div className="drop-icon">{processing ? '⏳' : '📋'}</div>
          <div className="drop-title">{processing ? 'Reading with AI…' : 'Drop report here or click to browse'}</div>
          <div className="drop-sub">{processing ? 'Extracting conditions, vitals & findings…' : 'PDF, lab results, clinic letters, image scans'}</div>
          {processing && <div className="progress-bar"><div className="progress-fill"/></div>}
        </div>

        <div style={{ textAlign:'center',marginTop:8 }}>
          <span style={{ fontSize:11,color:'var(--muted)' }}>After upload, Overview, Records, Vitals and AI Advisor all update automatically.</span>
        </div>
      </div>
    </div>
  )
}
