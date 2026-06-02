export interface Vital {
  id?: string
  user_id?: string
  date: string
  bp: string
  weight: number | null
  bmi: number | null
  waist: number | null
  pulse: number | null
  glucose: number | null
  temp: number | null
  spo2: number | null
  notes: string
  source: string
  created_at?: string
}

export interface Visit {
  id?: string
  user_id?: string
  date: string
  doctor: string
  hospital: string
  specialty: string
  category: string
  diagnosis: string
  notes: string
  created_at?: string
}

export interface Diagnosis {
  id?: string
  user_id?: string
  date: string
  name: string
  type: string
  status: string
  doctor: string
  notes: string
  created_at?: string
}

export interface Medication {
  id?: string
  user_id?: string
  name: string
  type: string
  dose: string
  frequency: string
  status: string
  since: string
  prescribed_by: string
  reason: string
  notes: string
  created_at?: string
}

export interface Report {
  id?: string
  user_id?: string
  name: string
  uploaded_at: string
  category: string
  icon: string
  summary: string
  findings: string[]
  follow_up: string
  full_text: string
  created_at?: string
}

export interface HealthData {
  vitals: Vital[]
  visits: Visit[]
  diagnoses: Diagnosis[]
  medications: Medication[]
  reports: Report[]
  conditions: string[]
}

export type TabName = 'Overview' | 'Records' | 'Vitals' | 'AI Advisor'
export type ModalMode = 'log' | 'upload'
export type ModalSection = 'vitals' | 'visit' | 'diagnosis' | 'medication'
