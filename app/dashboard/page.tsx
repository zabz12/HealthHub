'use client'

import { useEffect, useState, useCallback } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { createClient } from '@/lib/supabase'
import { HealthData, TabName, Vital, Visit, Diagnosis, Medication, Report } from '@/lib/types'
import Overview from '@/components/Overview'
import Records from '@/components/Records'
import Vitals from '@/components/Vitals'
import AIAdvisor from '@/components/AIAdvisor'
import AddRecordModal from '@/components/AddRecordModal'
import UploadModal from '@/components/UploadModal'

const TABS: TabName[] = ['Overview', 'Records', 'Vitals', 'AI Advisor']

const EMPTY_DATA: HealthData = {
  vitals: [], visits: [], diagnoses: [], medications: [], reports: [], conditions: [],
}

export default function Dashboard() {
  const router = useRouter()
  const params = useSearchParams()
  const isGuest = params.get('guest') === 'true'
  const supabase = createClient()

  const [tab, setTab] = useState<TabName>('Overview')
  const [data, setData] = useState<HealthData>(EMPTY_DATA)
  const [userId, setUserId] = useState<string | null>(null)
  const [token, setToken] = useState<string | null>(null)
  const [userName, setUserName] = useState('Guest')
  const [userEmail, setUserEmail] = useState('')
  const [loading, setLoading] = useState(true)
  const [showAddRecord, setShowAddRecord] = useState(false)
  const [showUpload, setShowUpload] = useState(false)

  // ── Auth check ──────────────────────────────────────────────────────────
  useEffect(() => {
    if (isGuest) {
      setLoading(false)
      return
    }
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session) { router.push('/'); return }
      const u = session.user
      setUserId(u.id)
      setToken(session.access_token)
      setUserName(u.user_metadata?.name ?? u.email?.split('@')[0] ?? 'User')
      setUserEmail(u.email ?? '')
      loadAll(u.id)
    })
  }, [isGuest]) // eslint-disable-line

  // ── Load all data from Supabase ─────────────────────────────────────────
  async function loadAll(uid: string) {
    setLoading(true)
    try {
      const [vit, vis, dia, med, rep] = await Promise.all([
        supabase.from('vitals').select('*').eq('user_id', uid).order('date'),
        supabase.from('visits').select('*').eq('user_id', uid).order('date', { ascending: false }),
        supabase.from('diagnoses').select('*').eq('user_id', uid).order('created_at', { ascending: false }),
        supabase.from('medications').select('*').eq('user_id', uid).order('created_at', { ascending: false }),
        supabase.from('reports').select('*').eq('user_id', uid).order('created_at', { ascending: false }),
      ])
      setData({
        vitals:      (vit.data  ?? []) as Vital[],
        visits:      (vis.data  ?? []) as Visit[],
        diagnoses:   (dia.data  ?? []) as Diagnosis[],
        medications: (med.data  ?? []) as Medication[],
        reports:     (rep.data  ?? []) as Report[],
        conditions:  Array.from(new Set((dia.data ?? []).map((d: Diagnosis) => d.name))),
      })
    } catch (e) { console.error('Load error:', e) }
    setLoading(false)
  }

  // ── Optimistic update helper ────────────────────────────────────────────
  function optimisticAdd<T>(key: keyof HealthData, item: T) {
    setData(prev => ({ ...prev, [key]: [item, ...(prev[key] as T[])] }))
  }

  // ── Save handlers ───────────────────────────────────────────────────────
  const saveVital = useCallback(async (v: Omit<Vital, 'id' | 'user_id' | 'created_at'>) => {
    if (isGuest) { optimisticAdd('vitals', v); return }
    const { data: row } = await supabase.from('vitals').insert({ ...v, user_id: userId }).select().single()
    optimisticAdd('vitals', row ?? v)
    setData(prev => ({ ...prev, vitals: [...prev.vitals].sort((a,b) => a.date.localeCompare(b.date)) }))
  }, [userId, isGuest]) // eslint-disable-line

  const saveVisit = useCallback(async (v: Omit<Visit, 'id' | 'user_id' | 'created_at'>) => {
    if (isGuest) { optimisticAdd('visits', v); return }
    const { data: row } = await supabase.from('visits').insert({ ...v, user_id: userId }).select().single()
    optimisticAdd('visits', row ?? v)
  }, [userId, isGuest]) // eslint-disable-line

  const saveDiagnosis = useCallback(async (d: Omit<Diagnosis, 'id' | 'user_id' | 'created_at'>) => {
    if (isGuest) { optimisticAdd('diagnoses', d); return }
    const { data: row } = await supabase.from('diagnoses').insert({ ...d, user_id: userId }).select().single()
    optimisticAdd('diagnoses', row ?? d)
    setData(prev => ({ ...prev, conditions: Array.from(new Set([...prev.conditions, d.name])) }))
  }, [userId, isGuest]) // eslint-disable-line

  const saveMedication = useCallback(async (m: Omit<Medication, 'id' | 'user_id' | 'created_at'>) => {
    if (isGuest) { optimisticAdd('medications', m); return }
    const { data: row } = await supabase.from('medications').insert({ ...m, user_id: userId }).select().single()
    optimisticAdd('medications', row ?? m)
  }, [userId, isGuest]) // eslint-disable-line

  const saveReport = useCallback(async (r: Omit<Report, 'id' | 'user_id' | 'created_at'>) => {
    if (isGuest) { optimisticAdd('reports', r); return }
    const { data: row } = await supabase.from('reports').insert({ ...r, user_id: userId }).select().single()
    optimisticAdd('reports', row ?? r)
  }, [userId, isGuest]) // eslint-disable-line

  const addConditions = useCallback((newConds: string[]) => {
    setData(prev => ({ ...prev, conditions: Array.from(new Set([...prev.conditions, ...newConds])) }))
  }, [])

  async function handleLogout() {
    if (isGuest) { router.push('/'); return }
    await supabase.auth.signOut()
    router.push('/')
  }

  const init = userName ? userName[0].toUpperCase() : '?'

  if (loading) return (
    <div style={{ minHeight:'100vh',display:'flex',alignItems:'center',justifyContent:'center',color:'var(--muted)',fontSize:13 }}>
      Loading your health records…
    </div>
  )

  return (
    <>
      <div style={{ display:'flex',flexDirection:'column',minHeight:'100vh' }}>
        {/* Header */}
        <div className="app-header">
          <div className="header-top">
            <div className="avatar">{init}</div>
            <div>
              <div className="header-name">MyHealthRecord</div>
              <div className="header-sub">
                {isGuest ? 'Guest mode — data not saved' : `${userName} · ${userEmail}`}
              </div>
            </div>
            <div className="header-actions">
              <span className="badge badge-red">{data.diagnoses.length} Diagnoses</span>
              <span className="badge badge-blue">{data.reports.length} Reports</span>
              <button className="btn-secondary" onClick={() => setShowAddRecord(true)}>✏️ Add Record</button>
              <button className="btn-primary" onClick={() => setShowUpload(true)}>⬆ Upload Report</button>
              <button className="btn-ghost" onClick={handleLogout}>Sign out</button>
            </div>
          </div>
          <div className="app-tabs">
            {TABS.map(t => (
              <button key={t} className={`app-tab ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)}>{t}</button>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="app-content">
          {tab === 'Overview'    && <Overview data={data} />}
          {tab === 'Records'     && <Records data={data} onAddRecord={() => setShowAddRecord(true)} onUpload={() => setShowUpload(true)} />}
          {tab === 'Vitals'      && <Vitals data={data} onLog={() => setShowAddRecord(true)} />}
          {tab === 'AI Advisor'  && <AIAdvisor data={data} userName={userName} />}
        </div>
      </div>

      {/* Modals */}
      {showAddRecord && (
        <AddRecordModal
          onClose={() => setShowAddRecord(false)}
          onSaveVital={saveVital}
          onSaveVisit={saveVisit}
          onSaveDiagnosis={saveDiagnosis}
          onSaveMedication={saveMedication}
        />
      )}
      {showUpload && (
        <UploadModal
          onClose={() => setShowUpload(false)}
          onSaveReport={saveReport}
          onSaveVisit={saveVisit}
          onSaveVital={saveVital}
          onAddConditions={addConditions}
        />
      )}
    </>
  )
}
