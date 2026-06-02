'use client'

import { HealthData, Vital } from '@/lib/types'

function Chart({ vitals }: { vitals: Vital[] }) {
  if (vitals.length < 2) return (
    <div className="empty-state"><div className="empty-icon">📊</div><div>Add at least 2 readings to see your trend</div></div>
  )
  const W=520,H=130,pl=44,pr=16,pt=14,pb=30,iw=W-pl-pr,ih=H-pt-pb,n=vitals.length
  const ws = vitals.map(v => v.weight ?? 0).filter(Boolean)
  const bs = vitals.map(v => v.bmi ?? 0).filter(Boolean)
  if (!ws.length || !bs.length) return null
  const minW=Math.min(...ws)-1, maxW=Math.max(...ws)+1
  const minB=Math.min(...bs)-.5, maxB=Math.max(...bs)+.5
  const xAt = (i:number) => pl + i*(iw/(n-1))
  const yW  = (v:number) => ih - ((v-minW)/(maxW-minW))*ih + pt
  const yB  = (v:number) => ih - ((v-minB)/(maxB-minB))*ih + pt
  const pathW = vitals.map((v,i) => `${i===0?'M':'L'}${xAt(i)},${yW(v.weight??0)}`).join(' ')
  const pathB = vitals.map((v,i) => `${i===0?'M':'L'}${xAt(i)},${yB(v.bmi??0)}`).join(' ')

  return (
    <div className="cw">
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" style={{ minWidth:300 }}>
        {[0,.5,1].map(t => <line key={t} x1={pl} x2={W-pr} y1={pt+t*ih} y2={pt+t*ih} stroke="var(--border)" strokeWidth={1}/>)}
        <path d={pathW} fill="none" stroke="var(--accent)" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round"/>
        <path d={pathB} fill="none" stroke="var(--accent2)" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round"/>
        {vitals.map((v,i) => (
          <g key={i}>
            <circle cx={xAt(i)} cy={yW(v.weight??0)} r={4} fill="var(--accent)"/>
            <circle cx={xAt(i)} cy={yB(v.bmi??0)} r={4} fill="var(--accent2)"/>
            <text x={xAt(i)} y={H-4} textAnchor="middle" fill="var(--muted)" fontSize={9}>{v.date}</text>
          </g>
        ))}
        <text x={pl-4} y={pt+4} textAnchor="end" fill="var(--accent)" fontSize={9}>kg</text>
        <text x={pl-4} y={H-pb} textAnchor="end" fill="var(--accent2)" fontSize={9}>BMI</text>
      </svg>
      <div style={{ display:'flex',gap:16,marginTop:6,fontSize:11,color:'var(--muted)' }}>
        <span><span style={{ color:'var(--accent)' }}>●</span> Weight (kg)</span>
        <span><span style={{ color:'var(--accent2)' }}>●</span> BMI</span>
      </div>
    </div>
  )
}

export default function Vitals({ data, onLog }: { data: HealthData; onLog: () => void }) {
  const sorted = [...data.vitals]
  const latest = sorted.at(-1)
  const prev   = sorted.at(-2)

  return (
    <div className="flex-col">
      {latest && (
        <div className="grid3">
          <div className="card">
            <div className="card-title">Blood Pressure</div>
            <div className="card-value">{latest.bp || '—'}</div>
            <div className="card-sub">mmHg · latest</div>
          </div>
          <div className="card">
            <div className="card-title">Weight</div>
            <div className="card-value">{latest.weight ?? '—'}</div>
            <div className="card-sub">
              kg{prev?.weight ? ` · ${latest.weight! - prev.weight! <= 0 ? '↓' : '↑'}${Math.abs(+(latest.weight! - prev.weight!).toFixed(1))} vs prev` : ''}
            </div>
          </div>
          <div className="card">
            <div className="card-title">Waist</div>
            <div className="card-value" style={{ color: prev?.waist && latest.waist && latest.waist <= prev.waist ? 'var(--green)' : undefined }}>
              {latest.waist ?? '—'}
            </div>
            <div className="card-sub">cm</div>
          </div>
        </div>
      )}

      <div className="card">
        <div className="card-title">Weight & BMI Trend</div>
        <Chart vitals={sorted} />
      </div>

      <div className="card">
        <div style={{ display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:12 }}>
          <div className="card-title" style={{ marginBottom:0 }}>All Readings ({sorted.length})</div>
          <button className="btn-secondary" style={{ fontSize:11,padding:'5px 12px' }} onClick={onLog}>✏️ Log Reading</button>
        </div>
        {sorted.length === 0 ? (
          <div className="empty-state"><div className="empty-icon">📋</div><div>No readings yet — click Log Reading above</div></div>
        ) : (
          <div style={{ overflowX:'auto' }}>
            <table style={{ width:'100%',borderCollapse:'collapse',fontSize:11 }}>
              <thead>
                <tr>
                  {['Date','BP','Weight (kg)','BMI','Waist (cm)','Pulse','Glucose','Source'].map(h => (
                    <th key={h} style={{ textAlign:'left',padding:'7px 10px',color:'var(--muted)',fontWeight:600,borderBottom:'1px solid var(--border)',whiteSpace:'nowrap' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {[...sorted].reverse().map((v, i) => (
                  <tr key={i} style={{ borderBottom:'1px solid var(--border)' }}>
                    <td style={{ padding:'7px 10px',whiteSpace:'nowrap' }}>{v.date}</td>
                    <td style={{ padding:'7px 10px' }}>{v.bp}</td>
                    <td style={{ padding:'7px 10px' }}>{v.weight}</td>
                    <td style={{ padding:'7px 10px' }}>{v.bmi}</td>
                    <td style={{ padding:'7px 10px' }}>{v.waist}</td>
                    <td style={{ padding:'7px 10px' }}>{v.pulse}</td>
                    <td style={{ padding:'7px 10px',color: v.glucose && v.glucose > 6.1 ? 'var(--warn)' : undefined }}>{v.glucose ?? '—'}</td>
                    <td style={{ padding:'7px 10px',color:'var(--muted)',fontSize:10 }}>{v.source || 'Baseline'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
