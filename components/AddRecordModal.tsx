'use client'

import { useState } from 'react'
import { ModalSection, Vital, Visit, Diagnosis, Medication } from '@/lib/types'

type Props = {
  onClose: () => void
  onSaveVital: (v: Omit<Vital, 'id' | 'user_id' | 'created_at'>) => Promise<void>
  onSaveVisit: (v: Omit<Visit, 'id' | 'user_id' | 'created_at'>) => Promise<void>
  onSaveDiagnosis: (d: Omit<Diagnosis, 'id' | 'user_id' | 'created_at'>) => Promise<void>
  onSaveMedication: (m: Omit<Medication, 'id' | 'user_id' | 'created_at'>) => Promise<void>
}

const today = new Date().toISOString().slice(0, 10)

export default function AddRecordModal({ onClose, onSaveVital, onSaveVisit, onSaveDiagnosis, onSaveMedication }: Props) {
  const [section, setSection] = useState<ModalSection>('vitals')
  const [saving, setSaving] = useState(false)
  const [flash, setFlash] = useState('')

  // Vitals state
  const [vDate, setVDate] = useState(today)
  const [vBP, setVBP] = useState('')
  const [vPulse, setVPulse] = useState('')
  const [vWeight, setVWeight] = useState('')
  const [vBMI, setVBMI] = useState('')
  const [vWaist, setVWaist] = useState('')
  const [vGlucose, setVGlucose] = useState('')
  const [vTemp, setVTemp] = useState('')
  const [vSpo2, setVSpo2] = useState('')
  const [vNotes, setVNotes] = useState('')

  // Visit state
  const [viDate, setViDate] = useState(today)
  const [viCat, setViCat] = useState('Cardiovascular')
  const [viDoctor, setViDoctor] = useState('')
  const [viHosp, setViHosp] = useState('')
  const [viSpec, setViSpec] = useState('')
  const [viDx, setViDx] = useState('')
  const [viNotes, setViNotes] = useState('')
  const [viFollowup, setViFollowup] = useState('')

  // Diagnosis state
  const [dName, setDName] = useState('')
  const [dType, setDType] = useState('Cardiovascular')
  const [dStatus, setDStatus] = useState('Active')
  const [dDate, setDDate] = useState(today)
  const [dDoctor, setDDoctor] = useState('')
  const [dNotes, setDNotes] = useState('')

  // Medication state
  const [mName, setMName] = useState('')
  const [mType, setMType] = useState('Prescription')
  const [mDose, setMDose] = useState('')
  const [mFreq, setMFreq] = useState('Once daily')
  const [mStatus, setMStatus] = useState('Active')
  const [mSince, setMSince] = useState(today)
  const [mDoctor, setMDoctor] = useState('')
  const [mReason, setMReason] = useState('')
  const [mNotes, setMNotes] = useState('')

  function showFlash(msg: string) {
    setFlash(msg)
    setTimeout(() => { setFlash(''); onClose() }, 1000)
  }

  async function handleSave() {
    setSaving(true)
    try {
      if (section === 'vitals') {
        if (!vDate) { setSaving(false); return }
        await onSaveVital({
          date: vDate.slice(0, 7), bp: vBP, pulse: vPulse ? +vPulse : null,
          weight: vWeight ? +vWeight : null, bmi: vBMI ? +vBMI : null,
          waist: vWaist ? +vWaist : null, glucose: vGlucose ? +vGlucose : null,
          temp: vTemp ? +vTemp : null, spo2: vSpo2 ? +vSpo2 : null,
          notes: vNotes, source: '✏️ Manual entry',
        })
        showFlash('Vitals saved')
      } else if (section === 'visit') {
        if (!viDate) { setSaving(false); return }
        await onSaveVisit({
          date: viDate, doctor: viDoctor || 'Unknown', hospital: viHosp,
          specialty: viSpec || viCat, category: viCat, diagnosis: viDx,
          notes: viNotes + (viFollowup ? ` Follow-up: ${viFollowup}` : ''),
        })
        showFlash('Visit saved')
      } else if (section === 'diagnosis') {
        if (!dName) { setSaving(false); return }
        await onSaveDiagnosis({ date: dDate, name: dName, type: dType, status: dStatus, doctor: dDoctor, notes: dNotes })
        showFlash('Diagnosis saved')
      } else if (section === 'medication') {
        if (!mName) { setSaving(false); return }
        await onSaveMedication({
          name: mName, type: mType, dose: mDose, frequency: mFreq,
          status: mStatus, since: mSince.slice(0, 7),
          prescribed_by: mDoctor, reason: mReason, notes: mNotes,
        })
        showFlash('Medication saved')
      }
    } catch (e) { console.error(e) }
    setSaving(false)
  }

  const cats = ['Cardiovascular','General Practice','Ortho – Knee','Ortho – Spine','Eye','Gastrointestinal','Renal','Breast','Urology','Metabolic','Infectious','Other']

  return (
    <div className="modal-overlay open" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <button className="modal-close" onClick={onClose}>✕</button>
        <div className="modal-title">Add Health Record</div>
        <div className="modal-sub">Log vitals, hospital visits, diagnoses or medications.</div>

        {flash && <div className="flash">✓ {flash}</div>}

        <div className="modal-tabs">
          {(['vitals','visit','diagnosis','medication'] as ModalSection[]).map((s, i) => (
            <button key={s} className={`modal-tab ${section === s ? 'active' : ''}`} onClick={() => setSection(s)}>
              {['🩺 Vitals','🏥 Visit','🔬 Diagnosis','💊 Medication'][i]}
            </button>
          ))}
        </div>

        <div className="form-grid">
          {section === 'vitals' && <>
            <div className="form-divider">When</div>
            <div className="form-group"><label className="form-label">Date *</label><input className="form-input" type="date" value={vDate} onChange={e => setVDate(e.target.value)}/></div>
            <div className="form-group"><label className="form-label">Time</label><input className="form-input" type="time"/></div>
            <div className="form-divider">Measurements</div>
            <div className="form-group"><label className="form-label">Blood Pressure</label><input className="form-input" type="text" placeholder="120/80" value={vBP} onChange={e => setVBP(e.target.value)}/><span className="form-hint">mmHg</span></div>
            <div className="form-group"><label className="form-label">Resting Pulse</label><input className="form-input" type="number" placeholder="72" value={vPulse} onChange={e => setVPulse(e.target.value)}/><span className="form-hint">bpm</span></div>
            <div className="form-group"><label className="form-label">Weight (kg)</label><input className="form-input" type="number" step="0.1" placeholder="61.0" value={vWeight} onChange={e => setVWeight(e.target.value)}/></div>
            <div className="form-group"><label className="form-label">BMI</label><input className="form-input" type="number" step="0.01" placeholder="24.4" value={vBMI} onChange={e => setVBMI(e.target.value)}/></div>
            <div className="form-group"><label className="form-label">Waist (cm)</label><input className="form-input" type="number" placeholder="71" value={vWaist} onChange={e => setVWaist(e.target.value)}/></div>
            <div className="form-group"><label className="form-label">Fasting Glucose (mmol/L)</label><input className="form-input" type="number" step="0.01" placeholder="5.4" value={vGlucose} onChange={e => setVGlucose(e.target.value)}/></div>
            <div className="form-group"><label className="form-label">Temperature (°C)</label><input className="form-input" type="number" step="0.1" placeholder="37.0" value={vTemp} onChange={e => setVTemp(e.target.value)}/></div>
            <div className="form-group"><label className="form-label">SpO2 (%)</label><input className="form-input" type="number" placeholder="98" value={vSpo2} onChange={e => setVSpo2(e.target.value)}/></div>
            <div className="form-group form-span2"><label className="form-label">Notes</label><input className="form-input" type="text" placeholder="e.g. fasted 10 hrs…" value={vNotes} onChange={e => setVNotes(e.target.value)}/></div>
          </>}

          {section === 'visit' && <>
            <div className="form-divider">Appointment Details</div>
            <div className="form-group"><label className="form-label">Date *</label><input className="form-input" type="date" value={viDate} onChange={e => setViDate(e.target.value)}/></div>
            <div className="form-group"><label className="form-label">Category</label><select className="form-select" value={viCat} onChange={e => setViCat(e.target.value)}>{cats.map(c => <option key={c}>{c}</option>)}</select></div>
            <div className="form-group"><label className="form-label">Doctor Name</label><input className="form-input" type="text" placeholder="Dr. " value={viDoctor} onChange={e => setViDoctor(e.target.value)}/></div>
            <div className="form-group"><label className="form-label">Hospital / Clinic</label><input className="form-input" type="text" placeholder="Hospital name" value={viHosp} onChange={e => setViHosp(e.target.value)}/></div>
            <div className="form-group form-span2"><label className="form-label">Specialty</label><input className="form-input" type="text" placeholder="e.g. Cardiology, GP…" value={viSpec} onChange={e => setViSpec(e.target.value)}/></div>
            <div className="form-divider">Visit Summary</div>
            <div className="form-group form-span2"><label className="form-label">Diagnosis / Findings</label><input className="form-input" type="text" placeholder="Main diagnosis or findings" value={viDx} onChange={e => setViDx(e.target.value)}/></div>
            <div className="form-group form-span2"><label className="form-label">Doctor&apos;s Notes</label><textarea className="form-textarea" placeholder="What the doctor said, advice given…" value={viNotes} onChange={e => setViNotes(e.target.value)}/></div>
            <div className="form-group form-span2"><label className="form-label">Follow-Up Required</label><input className="form-input" type="text" placeholder="e.g. Return in 3 months…" value={viFollowup} onChange={e => setViFollowup(e.target.value)}/></div>
          </>}

          {section === 'diagnosis' && <>
            <div className="form-divider">Diagnosis Information</div>
            <div className="form-group form-span2"><label className="form-label">Condition Name *</label><input className="form-input" type="text" placeholder="e.g. Type 2 Diabetes…" value={dName} onChange={e => setDName(e.target.value)}/></div>
            <div className="form-group"><label className="form-label">Category</label><select className="form-select" value={dType} onChange={e => setDType(e.target.value)}>{cats.map(c => <option key={c}>{c}</option>)}</select></div>
            <div className="form-group"><label className="form-label">Status</label><select className="form-select" value={dStatus} onChange={e => setDStatus(e.target.value)}>{['Active','Surveillance','Monitor','Resolved','Action needed','Stable'].map(s => <option key={s}>{s}</option>)}</select></div>
            <div className="form-group"><label className="form-label">Date Diagnosed</label><input className="form-input" type="date" value={dDate} onChange={e => setDDate(e.target.value)}/></div>
            <div className="form-group"><label className="form-label">Diagnosing Doctor</label><input className="form-input" type="text" placeholder="Dr. " value={dDoctor} onChange={e => setDDoctor(e.target.value)}/></div>
            <div className="form-group form-span2"><label className="form-label">Notes</label><textarea className="form-textarea" placeholder="Details, symptoms…" value={dNotes} onChange={e => setDNotes(e.target.value)}/></div>
          </>}

          {section === 'medication' && <>
            <div className="form-divider">Medication Details</div>
            <div className="form-group form-span2"><label className="form-label">Medication Name *</label><input className="form-input" type="text" placeholder="e.g. Amlodipine, Vitamin D…" value={mName} onChange={e => setMName(e.target.value)}/></div>
            <div className="form-group"><label className="form-label">Type</label><select className="form-select" value={mType} onChange={e => setMType(e.target.value)}>{['Prescription','Supplement','OTC','Injection','Topical','Other'].map(s => <option key={s}>{s}</option>)}</select></div>
            <div className="form-group"><label className="form-label">Dose</label><input className="form-input" type="text" placeholder="e.g. 5mg" value={mDose} onChange={e => setMDose(e.target.value)}/></div>
            <div className="form-group"><label className="form-label">Frequency</label><select className="form-select" value={mFreq} onChange={e => setMFreq(e.target.value)}>{['Once daily','Twice daily','Three times daily','Every morning','Every night','As needed','Weekly','Monthly','Other'].map(s => <option key={s}>{s}</option>)}</select></div>
            <div className="form-group"><label className="form-label">Status</label><select className="form-select" value={mStatus} onChange={e => setMStatus(e.target.value)}>{['Active','Stopped','Paused'].map(s => <option key={s}>{s}</option>)}</select></div>
            <div className="form-group"><label className="form-label">Start Date</label><input className="form-input" type="date" value={mSince} onChange={e => setMSince(e.target.value)}/></div>
            <div className="form-group"><label className="form-label">Prescribed By</label><input className="form-input" type="text" placeholder="Dr. " value={mDoctor} onChange={e => setMDoctor(e.target.value)}/></div>
            <div className="form-group form-span2"><label className="form-label">Reason</label><input className="form-input" type="text" placeholder="e.g. Blood pressure…" value={mReason} onChange={e => setMReason(e.target.value)}/></div>
            <div className="form-group form-span2"><label className="form-label">Notes</label><textarea className="form-textarea" placeholder="Side effects, observations…" value={mNotes} onChange={e => setMNotes(e.target.value)}/></div>
          </>}

          <button className="modal-save" onClick={handleSave} disabled={saving}>
            {saving ? 'Saving…' : `Save ${section.charAt(0).toUpperCase() + section.slice(1)}`}
          </button>
        </div>
      </div>
    </div>
  )
}
