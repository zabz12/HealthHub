'use client'

import { HealthData } from '@/lib/types'
import { getCond } from '@/lib/conditionColors'

export default function Records({
  data,
  onAddRecord,
  onUpload,
}: {
  data: HealthData
  onAddRecord: () => void
  onUpload: () => void
}) {
  return (
    <div className="flex-col">
      {/* CTA banner */}
      <div style={{ background:'rgba(56,189,248,.06)',border:'1px solid rgba(56,189,248,.15)',borderRadius:10,padding:14,display:'flex',alignItems:'center',gap:14,flexWrap:'wrap' }}>
        <div style={{ fontSize:26 }}>📋</div>
        <div style={{ flex:1,minWidth:180 }}>
          <div style={{ fontSize:13,fontWeight:600,marginBottom:3 }}>Add to your health record</div>
          <div style={{ fontSize:11,color:'var(--muted)' }}>
            Use <b style={{ color:'var(--accent2)' }}>Add Record</b> to log manually, or <b style={{ color:'var(--accent)' }}>Upload Report</b> for AI extraction.
          </div>
        </div>
        <div style={{ display:'flex',gap:8,flexWrap:'wrap' }}>
          <button className="btn-secondary" style={{ fontSize:11 }} onClick={onAddRecord}>✏️ Add Record</button>
          <button className="btn-primary" style={{ fontSize:11 }} onClick={onUpload}>⬆ Upload Report</button>
        </div>
      </div>

      {/* Reports */}
      <div className="card">
        <div className="card-title">Uploaded Reports ({data.reports.length})</div>
        {data.reports.length === 0 ? (
          <div className="empty-state"><div className="empty-icon">📭</div><div>No reports yet</div></div>
        ) : data.reports.map((r, i) => {
          const c = getCond(r.category)
          return (
            <div key={i} className="report-card">
              <div className="report-header">
                <div className="report-icon">{r.icon}</div>
                <div>
                  <div className="report-name">{r.name}</div>
                  <div className="report-meta">{r.uploaded_at} · {r.category}</div>
                </div>
                <span className="badge" style={{ background:c.bg,color:c.color,border:`1px solid ${c.color}33`,marginLeft:'auto' }}>{r.category}</span>
              </div>
              <div className="report-extracted">
                <div className="report-extracted-label">AI Extracted</div>
                <div className="report-extracted-text">{r.summary}</div>
                {r.findings.length > 0 && (
                  <ul className="finding-list">
                    {r.findings.map((f, j) => <li key={j}>{f}</li>)}
                  </ul>
                )}
                {r.follow_up && <div style={{ marginTop:6,fontSize:11,color:'var(--warn)' }}>📋 {r.follow_up}</div>}
              </div>
            </div>
          )
        })}
      </div>

      {/* Visits */}
      <div className="card">
        <div className="card-title">Hospital Visits ({data.visits.length})</div>
        {data.visits.length === 0 ? (
          <div className="empty-state"><div className="empty-icon">🏥</div><div>No visits logged</div></div>
        ) : data.visits.map((v, i) => {
          const c = getCond(v.category)
          return (
            <div key={i} className="visit-card">
              <div className="visit-top">
                <div>
                  <div className="visit-doctor">{v.doctor}{v.hospital ? ` — ${v.hospital}` : ''}</div>
                  <div className="visit-specialty">{v.specialty || v.category}</div>
                </div>
                <div style={{ display:'flex',flexDirection:'column',alignItems:'flex-end',gap:4 }}>
                  <span className="visit-date">{v.date}</span>
                  <span className="badge" style={{ background:c.bg,color:c.color,border:`1px solid ${c.color}33` }}>{c.icon} {v.category}</span>
                </div>
              </div>
              {v.diagnosis && <div style={{ fontSize:12,fontWeight:500,marginBottom:4 }}>{v.diagnosis}</div>}
              <div className="visit-notes">{v.notes}</div>
            </div>
          )
        })}
      </div>

      {/* Diagnoses */}
      <div className="card">
        <div className="card-title">Diagnoses ({data.diagnoses.length})</div>
        {data.diagnoses.length === 0 ? (
          <div className="empty-state"><div className="empty-icon">🔬</div><div>No diagnoses logged</div></div>
        ) : data.diagnoses.map((d, i) => {
          const c = getCond(d.type)
          const sc = d.status === 'Active' ? 'var(--warn)' : d.status === 'Action needed' ? 'var(--red)' : d.status === 'Resolved' ? 'var(--green)' : 'var(--muted)'
          return (
            <div key={i} style={{ display:'flex',alignItems:'flex-start',gap:10,padding:'10px 0',borderBottom:'1px solid var(--border)' }}>
              <div style={{ width:30,height:30,borderRadius:8,background:c.bg,display:'flex',alignItems:'center',justifyContent:'center',fontSize:13,flexShrink:0 }}>{c.icon}</div>
              <div style={{ flex:1 }}>
                <div style={{ display:'flex',justifyContent:'space-between',alignItems:'flex-start' }}>
                  <div style={{ fontSize:13,fontWeight:500 }}>{d.name}</div>
                  <span className="badge" style={{ background:`${sc}22`,color:sc,border:`1px solid ${sc}44`,whiteSpace:'nowrap' }}>{d.status}</span>
                </div>
                <div style={{ fontSize:11,color:'var(--muted)',marginTop:2 }}>{d.type} · {d.date}{d.doctor ? ` · ${d.doctor}` : ''}</div>
                {d.notes && <div style={{ fontSize:11,color:'var(--muted)',marginTop:4,lineHeight:1.5 }}>{d.notes}</div>}
              </div>
            </div>
          )
        })}
      </div>

      {/* Medications */}
      <div className="card">
        <div className="card-title">Medications & Supplements ({data.medications.length})</div>
        {data.medications.length === 0 ? (
          <div className="empty-state"><div className="empty-icon">💊</div><div>No medications logged</div></div>
        ) : data.medications.map((m, i) => {
          const sc = m.status === 'Active' ? 'var(--green)' : m.status === 'Stopped' ? 'var(--red)' : 'var(--warn)'
          return (
            <div key={i} className="med-row">
              <div className="med-icon" style={{ background:'rgba(56,189,248,.1)' }}>{m.type === 'Supplement' ? '🌿' : '💊'}</div>
              <div style={{ flex:1 }}>
                <div style={{ display:'flex',justifyContent:'space-between',alignItems:'flex-start' }}>
                  <div className="med-name">{m.name}{m.dose ? ` — ${m.dose}` : ''}</div>
                  <span className="badge" style={{ background:`${sc}22`,color:sc,border:`1px solid ${sc}44` }}>{m.status}</span>
                </div>
                <div className="med-detail">
                  {m.frequency}{m.since ? ` · since ${m.since}` : ''}{m.prescribed_by ? ` · ${m.prescribed_by}` : ''}{m.reason ? ` · ${m.reason}` : ''}
                </div>
                {m.notes && <div style={{ fontSize:11,color:'var(--muted)',marginTop:3 }}>{m.notes}</div>}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
