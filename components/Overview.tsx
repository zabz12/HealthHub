'use client'

import { HealthData } from '@/lib/types'
import { getCond } from '@/lib/conditionColors'

export default function Overview({ data }: { data: HealthData }) {
  const latest = data.vitals.at(-1)
  const prev   = data.vitals.at(-2)
  const activeDiagnoses  = data.diagnoses.filter(d => ['Active','Action needed','Monitor'].includes(d.status))
  const activeMedications = data.medications.filter(m => m.status === 'Active')

  return (
    <div className="flex-col">
      {/* Stats */}
      {latest ? (
        <div className="grid4">
          {[
            { label: 'Blood Pressure', value: latest.bp || '—', sub: 'mmHg' },
            { label: 'Weight', value: latest.weight ? `${latest.weight}` : '—', sub: `kg · BMI ${latest.bmi ?? '—'}` },
            {
              label: 'Waist', sub: 'cm',
              value: latest.waist ? `${latest.waist}` : '—',
              color: prev?.waist && latest.waist && latest.waist <= prev.waist ? 'var(--green)' : undefined,
            },
            {
              label: 'Glucose', sub: 'mmol/L fasting',
              value: latest.glucose ? `${latest.glucose}` : '—',
              color: latest.glucose && latest.glucose > 6.1 ? 'var(--warn)' : undefined,
            },
          ].map(s => (
            <div key={s.label} className="card">
              <div className="card-title">{s.label}</div>
              <div className="card-value" style={{ fontSize: 22, color: s.color }}>{s.value}</div>
              <div className="card-sub">{s.sub}</div>
            </div>
          ))}
        </div>
      ) : (
        <div className="alert alert-info">
          <div className="alert-label">Get started</div>
          Click <b>Add Record</b> to log your first vitals, or <b>Upload Report</b> to import a medical report.
        </div>
      )}

      <div className="grid2">
        {/* Active diagnoses */}
        <div className="card">
          <div className="card-title">Active Diagnoses ({activeDiagnoses.length})</div>
          {activeDiagnoses.length === 0 ? (
            <div className="empty-state"><div>No active diagnoses — add via Add Record</div></div>
          ) : activeDiagnoses.map((d, i) => {
            const c = getCond(d.type)
            return (
              <div key={i} style={{ display:'flex', alignItems:'flex-start', gap:10, padding:'10px 0', borderBottom:'1px solid var(--border)' }}>
                <div style={{ width:28,height:28,borderRadius:8,background:c.bg,display:'flex',alignItems:'center',justifyContent:'center',fontSize:13,flexShrink:0 }}>{c.icon}</div>
                <div>
                  <div style={{ fontSize:13,fontWeight:500 }}>{d.name}</div>
                  <div style={{ fontSize:11,color:c.color,marginTop:2 }}>{d.status} · {d.type}</div>
                </div>
              </div>
            )
          })}
        </div>

        {/* Active medications */}
        <div className="card">
          <div className="card-title">Active Medications ({activeMedications.length})</div>
          {activeMedications.length === 0 ? (
            <div className="empty-state"><div>No medications — add via Add Record</div></div>
          ) : activeMedications.map((m, i) => (
            <div key={i} className="med-row">
              <div className="med-icon" style={{ background:'rgba(56,189,248,.1)' }}>
                {m.type === 'Supplement' ? '🌿' : '💊'}
              </div>
              <div>
                <div className="med-name">{m.name}{m.dose ? ` — ${m.dose}` : ''}</div>
                <div className="med-detail">
                  {m.frequency}{m.since ? ` · since ${m.since}` : ''}{m.reason ? ` · ${m.reason}` : ''}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* All conditions */}
      {data.conditions.length > 0 && (
        <div className="card">
          <div className="card-title">All Conditions ({data.conditions.length})</div>
          <div className="pill-list">
            {data.conditions.map((c, i) => <span key={i} className="pill pill-warn">{c}</span>)}
          </div>
        </div>
      )}
    </div>
  )
}
