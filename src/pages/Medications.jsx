import { useEffect, useMemo, useState } from 'react'
import { useAuth } from '../auth.jsx'
import { subscribe, addEntry, setEntry, deleteEntry } from '../data.js'
import { format } from 'date-fns'
import { Pill, Plus, Trash2, CheckCircle, Circle, Activity, Zap, Clock, X, Pencil } from 'lucide-react'
import { isMedDueToday, lastTakenDate, computeDrugLevel, steadyStateLevel, DOW_LABELS } from '../clinical/meds.js'
import { LineChart, Line, ResponsiveContainer, XAxis, YAxis, CartesianGrid, Tooltip, ReferenceLine } from 'recharts'

const today = () => format(new Date(), 'yyyy-MM-dd')

const FREQUENCIES = [
  { value: 'daily', label: 'Daily' },
  { value: 'weekly', label: 'Weekly (every 7 days)' },
  { value: 'specific-days', label: 'Specific days of the week' },
  { value: 'asNeeded', label: 'As needed' },
]
const TIMES = ['morning', 'afternoon', 'evening', 'bedtime', 'withFood', 'asDirected']
const UNITS = ['mg', 'mcg', 'g', 'ml', 'units', 'tablets', 'capsules']

const blankForm = () => ({
  name: '', dose: '', unit: 'mg', frequency: 'daily',
  daysOfWeek: [],
  timeOfDay: 'morning', startDate: today(), endDate: '', notes: '',
  halfLifeHours: '',
})

export default function Medications() {
  const { user } = useAuth()
  const uid = user?.uid
  const [meds, setMeds] = useState([])
  const [logs, setLogs] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState(blankForm())
  const [saving, setSaving] = useState(false)
  const [editId, setEditId] = useState(null)
  const [tab, setTab] = useState('list') // 'list' | 'levels'
  const [statForm, setStatForm] = useState(null) // null | object
  const [catchupForMed, setCatchupForMed] = useState(null) // null | med object

  useEffect(() => {
    if (!uid) return
    const u1 = subscribe(uid, 'medications', setMeds, { orderByField: 'createdAt' })
    const u2 = subscribe(uid, 'medicationLog', setLogs, { limit: 500 })
    return () => { u1(); u2() }
  }, [uid])

  const todayStr = today()

  const isTakenToday = (medId) => logs.some(l => l.date === todayStr && l.medId === medId)

  const markTaken = async (med) => {
    if (isTakenToday(med.id)) return
    await addEntry(uid, 'medicationLog', { date: todayStr, medId: med.id, name: med.name, dose: med.dose, unit: med.unit })
  }

  // Log a one-off / PRN / stat dose (e.g. paracetamol) — not tied to a scheduled medication.
  // Stored in medicationLog with stat:true so it shows on history but never triggers the
  // due-today flag and never shifts the schedule of an existing med.
  const saveStatDose = async (data) => {
    await addEntry(uid, 'medicationLog', {
      stat: true,
      outOfSchedule: true,
      date: data.date,
      name: data.name.trim(),
      dose: data.dose,
      unit: data.unit,
      halfLifeHours: data.halfLifeHours ? parseFloat(data.halfLifeHours) : null,
      notes: data.notes || '',
    })
    setStatForm(null)
  }

  // Log a catch-up / out-of-schedule dose for an EXISTING scheduled medication.
  // The log entry is marked outOfSchedule:true so isMedDueToday / lastTakenDate ignore
  // it when computing the next planned dose date.
  const saveCatchupDose = async (med, date, outOfSchedule = false) => {
    await addEntry(uid, 'medicationLog', {
      medId: med.id,
      outOfSchedule,           // false = "forgot to log, counts as scheduled"
                               // true  = "took outside schedule, doesn't shift dates"
      date,
      name: med.name,
      dose: med.dose,
      unit: med.unit,
    })
    setCatchupForMed(null)
  }

  const resetForm = () => {
    setForm(blankForm())
    setEditId(null)
    setShowForm(false)
  }

  const toggleDow = (dow) => {
    setForm(p => {
      const set = new Set(p.daysOfWeek || [])
      set.has(dow) ? set.delete(dow) : set.add(dow)
      return { ...p, daysOfWeek: [...set].sort() }
    })
  }

  const save = async (e) => {
    e.preventDefault()
    if (!form.name || !form.dose) return
    if (form.frequency === 'specific-days' && (!form.daysOfWeek || form.daysOfWeek.length === 0)) {
      alert('Please pick at least one day of the week for this medication.')
      return
    }
    setSaving(true)
    try {
      const data = {
        name: form.name.trim(),
        dose: form.dose,
        unit: form.unit,
        frequency: form.frequency,
        daysOfWeek: form.frequency === 'specific-days' ? form.daysOfWeek : [],
        timeOfDay: form.timeOfDay,
        startDate: form.startDate,
        endDate: form.endDate || null,
        notes: form.notes,
        halfLifeHours: form.halfLifeHours ? parseFloat(form.halfLifeHours) : null,
      }
      if (editId) {
        await setEntry(uid, 'medications', editId, data)
      } else {
        await addEntry(uid, 'medications', data)
      }
      resetForm()
    } finally { setSaving(false) }
  }

  const startEdit = (med) => {
    setForm({
      name: med.name || '',
      dose: med.dose || '',
      unit: med.unit || 'mg',
      frequency: med.frequency || 'daily',
      daysOfWeek: med.daysOfWeek || [],
      timeOfDay: med.timeOfDay || 'morning',
      startDate: med.startDate || today(),
      endDate: med.endDate || '',
      notes: med.notes || '',
      halfLifeHours: med.halfLifeHours != null ? String(med.halfLifeHours) : '',
    })
    setEditId(med.id)
    setShowForm(true)
  }

  const daily = meds.filter(m => m.frequency === 'daily')
  const dueToday = meds.filter(m => {
    if (m.frequency === 'daily') return false
    const lt = lastTakenDate(logs, m.id)
    return isMedDueToday(m, todayStr, lt)
  })
  const other = meds.filter(m => m.frequency !== 'daily')

  // Meds eligible for PK levels chart: must have half-life and at least one log
  const trackedMeds = useMemo(() => meds.filter(m => m.halfLifeHours > 0), [meds])

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <h2 className="card-title mb-0">Prescribed Medications</h2>
        <div className="flex gap-2 flex-wrap">
          <button onClick={() => setTab(tab === 'list' ? 'levels' : 'list')} className="btn-ghost text-sm">
            {tab === 'list' ? <><Activity size={14}/> Levels</> : 'Back to list'}
          </button>
          {tab === 'list' && (
            <>
              <button onClick={() => setStatForm({ name: '', dose: '', unit: 'mg', date: todayStr, halfLifeHours: '', notes: '' })}
                className="btn-secondary text-sm">
                <Zap size={14}/> Stat dose
              </button>
              <button onClick={() => { resetForm(); setShowForm(s => !s) }} className="btn-primary">
                <Plus size={14}/> Add
              </button>
            </>
          )}
        </div>
      </div>

      <p className="text-xs text-muted -mt-2">For prescribed medications only. Always follow your doctor's instructions.</p>

      {statForm && <StatDoseForm form={statForm} setForm={setStatForm} onSave={saveStatDose}/>}
      {catchupForMed && <CatchupForm med={catchupForMed} onCancel={() => setCatchupForMed(null)} onSave={(date, outOfSchedule) => saveCatchupDose(catchupForMed, date, outOfSchedule)}/>}

      {tab === 'levels' && <LevelsTab meds={trackedMeds} logs={logs}/>}

      {tab === 'list' && (
        <>
          {showForm && (
            <div className="card">
              <div className="card-title">{editId ? 'Edit' : 'Add'} Medication</div>
              <form onSubmit={save} className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="md:col-span-2">
                  <label className="label">Name *</label>
                  <input type="text" className="input" placeholder="e.g. Mounjaro, Metformin"
                    value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))}/>
                </div>
                <div>
                  <label className="label">Dose *</label>
                  <input type="text" className="input" placeholder="e.g. 7.5"
                    value={form.dose} onChange={e => setForm(p => ({ ...p, dose: e.target.value }))}/>
                </div>
                <div>
                  <label className="label">Unit</label>
                  <select className="input" value={form.unit} onChange={e => setForm(p => ({ ...p, unit: e.target.value }))}>
                    {UNITS.map(u => <option key={u} value={u}>{u}</option>)}
                  </select>
                </div>
                <div className="md:col-span-2">
                  <label className="label">Frequency</label>
                  <select className="input" value={form.frequency}
                    onChange={e => setForm(p => ({ ...p, frequency: e.target.value, daysOfWeek: e.target.value === 'specific-days' ? p.daysOfWeek : [] }))}>
                    {FREQUENCIES.map(f => <option key={f.value} value={f.value}>{f.label}</option>)}
                  </select>
                </div>

                {form.frequency === 'specific-days' && (
                  <div className="md:col-span-2">
                    <label className="label">Days of the week</label>
                    <div className="flex flex-wrap gap-2">
                      {DOW_LABELS.map((label, dow) => {
                        const active = form.daysOfWeek.includes(dow)
                        return (
                          <button key={dow} type="button" onClick={() => toggleDow(dow)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                              active ? 'bg-accent text-bg' : 'bg-bg text-muted hover:text-text border border-border/40'
                            }`}>
                            {label}
                          </button>
                        )
                      })}
                    </div>
                    <p className="text-xs text-muted mt-1">e.g. Tick Mon and Thu for twice-weekly.</p>
                  </div>
                )}

                <div>
                  <label className="label">Time of day</label>
                  <select className="input" value={form.timeOfDay} onChange={e => setForm(p => ({ ...p, timeOfDay: e.target.value }))}>
                    {TIMES.map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label">Half-life (hours, optional)</label>
                  <input type="number" step="0.1" min="0" className="input" placeholder="e.g. 120 (Mounjaro ≈ 120h / 5d)"
                    value={form.halfLifeHours} inputMode="decimal" onChange={e => setForm(p => ({ ...p, halfLifeHours: e.target.value }))}/>
                </div>
                <div>
                  <label className="label">Start date</label>
                  <input type="date" className="input" value={form.startDate}
                    onChange={e => setForm(p => ({ ...p, startDate: e.target.value }))}/>
                </div>
                <div>
                  <label className="label">End date (optional)</label>
                  <input type="date" className="input" value={form.endDate}
                    onChange={e => setForm(p => ({ ...p, endDate: e.target.value }))}/>
                </div>
                <div className="md:col-span-2">
                  <label className="label">Notes</label>
                  <input type="text" className="input" placeholder="e.g. Take with food, rotate injection sites"
                    value={form.notes} onChange={e => setForm(p => ({ ...p, notes: e.target.value }))}/>
                </div>
                <div className="md:col-span-2 flex gap-2">
                  <button type="submit" className="btn-primary" disabled={saving}>
                    {saving ? 'Saving…' : editId ? 'Update' : 'Add medication'}
                  </button>
                  <button type="button" onClick={resetForm} className="btn-ghost">Cancel</button>
                </div>
              </form>
            </div>
          )}

          {meds.length === 0 ? (
            <div className="card text-center">
              <Pill size={32} className="text-muted mx-auto mb-2"/>
              <p className="text-sm text-muted">No medications added yet.</p>
              <p className="text-xs text-muted">Add prescribed medications to track doses, mark them taken, and graph levels over time.</p>
            </div>
          ) : (
            <>
              {daily.length > 0 && (
                <div className="card">
                  <div className="card-title">Daily medications — today</div>
                  <MedList meds={daily} uid={uid} isTakenToday={isTakenToday}
                    markTaken={markTaken} startEdit={startEdit}
                    onCatchup={setCatchupForMed} logs={logs}/>
                </div>
              )}

              {dueToday.length > 0 && (
                <div className="card border-warn/30">
                  <div className="card-title flex items-center gap-2">
                    <span className="chip-warn">Due today</span> Scheduled medications
                  </div>
                  <MedList meds={dueToday} uid={uid} isTakenToday={isTakenToday}
                    markTaken={markTaken} startEdit={startEdit} variant="due"
                    onCatchup={setCatchupForMed} logs={logs}/>
                </div>
              )}

              {other.length > 0 && (
                <div className="card">
                  <div className="card-title">All medications</div>
                  <div className="space-y-2">
                    {other.map(med => (
                      <div key={med.id} className="flex items-center justify-between bg-bg rounded-xl p-3">
                        <div>
                          <div className="text-sm font-medium text-text">{med.name}</div>
                          <div className="text-xs text-muted">
                            {med.dose} {med.unit} · {frequencyDescription(med)} · {med.timeOfDay}
                            {med.halfLifeHours ? ` · t½ ${med.halfLifeHours}h` : ''}
                          </div>
                          {med.notes && <div className="text-xs text-muted italic">{med.notes}</div>}
                        </div>
                        <div className="flex gap-2">
                          {med.frequency !== 'asNeeded' && (
                            <button onClick={() => setCatchupForMed(med)} className="btn-ghost p-1 text-xs" title="Log a missed/late dose">
                              <Clock size={13}/>
                            </button>
                          )}
                          <button onClick={() => startEdit(med)} className="btn-ghost p-1 text-xs">Edit</button>
                          <button onClick={() => deleteEntry(uid, 'medications', med.id)} className="btn-ghost p-1 text-danger">
                            <Trash2 size={13}/>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <RecentStatDoses logs={logs}/>
              <DoseLog logs={logs} uid={uid}/>
            </>
          )}
        </>
      )}
    </div>
  )
}

function frequencyDescription(med) {
  if (med.frequency === 'specific-days') {
    const days = (med.daysOfWeek || []).map(d => DOW_LABELS[d]).join(', ')
    return days ? `${days}` : 'specific days'
  }
  return med.frequency
}

function MedList({ meds, uid, isTakenToday, markTaken, startEdit, variant, onCatchup, logs = [] }) {
  return (
    <div className="space-y-2">
      {meds.map(med => {
        const taken = isTakenToday(med.id)
        const baseBg = variant === 'due'
          ? (taken ? 'bg-success/10 border border-success/20' : 'bg-warn/10')
          : (taken ? 'bg-success/10 border border-success/20' : 'bg-bg')
        return (
          <div key={med.id} className={`flex items-center justify-between rounded-xl p-3 ${baseBg}`}>
            <div className="flex items-center gap-3">
              {taken
                ? <CheckCircle size={18} className="text-success shrink-0"/>
                : <Circle size={18} className={variant === 'due' ? 'text-warn shrink-0' : 'text-muted shrink-0'}/>}
              <div>
                <div className="text-sm font-medium text-text">{med.name}</div>
                <div className="text-xs text-muted">
                  {med.dose} {med.unit} · {frequencyDescription(med)} · {med.timeOfDay}
                </div>
                {(() => {
                  const cutoff = new Date(); cutoff.setDate(cutoff.getDate() - 30)
                  const cutoffStr = cutoff.toISOString().slice(0, 10)
                  const taken30 = logs ? logs.filter(l => l.medId === med.id && !l.outOfSchedule && l.date >= cutoffStr).length : 0
                  const scheduled = med.frequency === 'daily' ? 30 : med.frequency === 'weekly' ? 4 : 0
                  if (!scheduled) return null
                  const pct = Math.round((taken30 / scheduled) * 100)
                  const cls = pct >= 90 ? 'chip-ok' : pct >= 70 ? 'chip-warn' : 'chip-bad'
                  return <span className={`${cls} text-xs mt-1 inline-block`}>{pct}% adherence</span>
                })()}
              </div>
            </div>
            <div className="flex items-center gap-1">
              {!taken && (
                <button onClick={() => markTaken(med)} className="btn-secondary text-xs py-1">Mark taken</button>
              )}
              <button onClick={() => onCatchup(med)} className="btn-ghost p-1 text-xs" title="Log a missed/late dose">
                <Clock size={13}/>
              </button>
              <button onClick={() => startEdit(med)} className="btn-ghost p-1 text-xs">Edit</button>
              <button onClick={() => deleteEntry(uid, 'medications', med.id)} className="btn-ghost p-1 text-danger">
                <Trash2 size={13}/>
              </button>
            </div>
          </div>
        )
      })}
    </div>
  )
}

// ── Stat / one-off / PRN dose form (e.g. paracetamol) ─────────────────────────
function StatDoseForm({ form, setForm, onSave }) {
  const submit = (e) => {
    e.preventDefault()
    if (!form.name || !form.dose) return
    onSave(form)
  }
  return (
    <div className="card border-accent/30">
      <div className="card-title flex items-center gap-2">
        <Zap size={16} className="text-accent"/> Log one-off / PRN dose
      </div>
      <p className="text-xs text-muted mb-3">For stat doses like paracetamol, ibuprofen, or anything taken outside a scheduled medication. Doesn’t need to be added as a full medication.</p>
      <form onSubmit={submit} className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div className="md:col-span-2">
          <label className="label">Name *</label>
          <input type="text" className="input" placeholder="e.g. Paracetamol"
            value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))}/>
        </div>
        <div>
          <label className="label">Dose *</label>
          <input type="text" className="input" placeholder="e.g. 1000"
            value={form.dose} onChange={e => setForm(p => ({ ...p, dose: e.target.value }))}/>
        </div>
        <div>
          <label className="label">Unit</label>
          <select className="input" value={form.unit} onChange={e => setForm(p => ({ ...p, unit: e.target.value }))}>
            {UNITS.map(u => <option key={u} value={u}>{u}</option>)}
          </select>
        </div>
        <div>
          <label className="label">Date taken</label>
          <input type="date" className="input" value={form.date}
            onChange={e => setForm(p => ({ ...p, date: e.target.value }))}/>
        </div>
        <div>
          <label className="label">Half-life (h, optional)</label>
          <input type="number" step="0.1" min="0" className="input"
            value={form.halfLifeHours} inputMode="decimal" onChange={e => setForm(p => ({ ...p, halfLifeHours: e.target.value }))}/>
        </div>
        <div className="md:col-span-2">
          <label className="label">Notes</label>
          <input type="text" className="input" placeholder="e.g. headache"
            value={form.notes} onChange={e => setForm(p => ({ ...p, notes: e.target.value }))}/>
        </div>
        <div className="md:col-span-2 flex gap-2">
          <button type="submit" className="btn-primary">Log dose</button>
          <button type="button" onClick={() => setForm(null)} className="btn-ghost">Cancel</button>
        </div>
      </form>
    </div>
  )
}

// ── Catch-up / out-of-schedule dose form for an existing scheduled med ──────
function CatchupForm({ med, onSave, onCancel }) {
  const [date, setDate] = useState(today())
  const [mode, setMode] = useState(null) // 'forgot' | 'late'

  const handleSave = () => {
    if (!mode) return
    // 'forgot' = took on schedule, just forgot to log -> outOfSchedule: false (counts as scheduled dose)
    // 'late'   = took outside schedule -> outOfSchedule: true (history only, doesn't shift next date)
    onSave(date, mode === 'late')
  }

  return (
    <div className="card border-accent/30 bg-accent/5">
      <div className="flex items-center justify-between mb-3">
        <div className="card-title flex items-center gap-2">
          <Clock size={16} className="text-accent"/> Log past dose: {med.name} {med.dose}{med.unit}
        </div>
        <button onClick={onCancel} className="btn-ghost p-1"><X size={15}/></button>
      </div>

      {/* Step 1 — which situation? */}
      <p className="text-sm text-text font-medium mb-2">What happened?</p>
      <div className="space-y-2 mb-4">
        <button
          onClick={() => setMode('forgot')}
          className={`w-full text-left rounded-xl border px-4 py-3 transition-colors ${
            mode === 'forgot'
              ? 'border-accent bg-accent/15'
              : 'border-border/30 bg-surfaceAlt hover:border-accent/30'
          }`}
        >
          <div className="text-sm font-semibold text-text">✓ I took it on time, just forgot to log it</div>
          <div className="text-xs text-muted mt-0.5">Counts as a scheduled dose. Keeps adherence accurate.</div>
        </button>
        <button
          onClick={() => setMode('late')}
          className={`w-full text-left rounded-xl border px-4 py-3 transition-colors ${
            mode === 'late'
              ? 'border-warn bg-warn/10'
              : 'border-border/30 bg-surfaceAlt hover:border-warn/20'
          }`}
        >
          <div className="text-sm font-semibold text-text">⏰ I took it late / outside my schedule</div>
          <div className="text-xs text-muted mt-0.5">Recorded in history and PK chart, but won't shift your next scheduled dose.</div>
        </button>
      </div>

      {/* Step 2 — date */}
      {mode && (
        <>
          <div className="mb-4">
            <label className="label">Date taken</label>
            <input
              type="date"
              className="input"
              value={date}
              max={today()}
              onChange={e => setDate(e.target.value)}
            />
          </div>
          <div className="flex gap-2">
            <button
              onClick={handleSave}
              className={mode === 'forgot' ? 'btn-primary flex-1' : 'btn-secondary flex-1 border-warn/40 text-warn'}
            >
              {mode === 'forgot' ? 'Log as scheduled dose' : 'Log as late dose'}
            </button>
            <button onClick={onCancel} className="btn-ghost">Cancel</button>
          </div>
        </>
      )}
    </div>
  )
}

// ── Recent stat/one-off doses panel ───────────────────────────────────────
// ── Dose Log (last 7 days, editable) ────────────────────────────────────────
function DoseLog({ logs, uid }) {
  const weekAgo = format(new Date(Date.now() - 7 * 86400000), 'yyyy-MM-dd')
  const recent = [...logs]
    .filter(l => (l.date || '') >= weekAgo)
    .sort((a, b) => (b.date || '').localeCompare(a.date || '') || (b.createdAt || 0) - (a.createdAt || 0))

  const [editingId, setEditingId] = useState(null)
  const [editForm, setEditForm] = useState({})
  const [saving, setSaving] = useState(false)

  if (recent.length === 0) return null

  const startEdit = (entry) => {
    setEditingId(entry.id)
    setEditForm({ date: entry.date || '', notes: entry.notes || '', dose: String(entry.dose || ''), unit: entry.unit || '' })
  }

  const saveEdit = async (entry) => {
    setSaving(true)
    try {
      await setEntry(uid, 'medicationLog', entry.id, {
        ...entry,
        date: editForm.date || entry.date,
        dose: parseFloat(editForm.dose) || entry.dose,
        unit: editForm.unit || entry.unit,
        notes: editForm.notes,
      })
      setEditingId(null)
    } finally { setSaving(false) }
  }

  // Group by date
  const byDate = {}
  recent.forEach(l => {
    const d = l.date || 'unknown'
    if (!byDate[d]) byDate[d] = []
    byDate[d].push(l)
  })

  return (
    <div className="card">
      <div className="card-title flex items-center gap-2">
        <Clock size={15} className="text-accent"/> Dose Log — last 7 days
      </div>
      <div className="space-y-3">
        {Object.entries(byDate).map(([date, entries]) => (
          <div key={date}>
            <div className="text-xs font-semibold text-muted uppercase tracking-wide mb-1.5">
              {date === format(new Date(), 'yyyy-MM-dd') ? 'Today' :
               date === format(new Date(Date.now() - 86400000), 'yyyy-MM-dd') ? 'Yesterday' :
               format(new Date(date + 'T12:00:00'), 'EEEE d MMM')}
            </div>
            <div className="space-y-1.5">
              {entries.map(entry => (
                <div key={entry.id}>
                  {editingId === entry.id ? (
                    <div className="bg-surfaceAlt rounded-xl p-3 space-y-2">
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="label text-xs">Date</label>
                          <input type="date" className="input" max={format(new Date(), 'yyyy-MM-dd')}
                            value={editForm.date}
                            onChange={e => setEditForm(p => ({ ...p, date: e.target.value }))}/>
                        </div>
                        <div>
                          <label className="label text-xs">Dose</label>
                          <div className="flex gap-1">
                            <input type="number" step="any" inputMode="decimal" className="input w-20"
                              value={editForm.dose}
                              onChange={e => setEditForm(p => ({ ...p, dose: e.target.value }))}/>
                            <input className="input w-16" placeholder="unit"
                              value={editForm.unit}
                              onChange={e => setEditForm(p => ({ ...p, unit: e.target.value }))}/>
                          </div>
                        </div>
                      </div>
                      <div>
                        <label className="label text-xs">Notes</label>
                        <input className="input" placeholder="optional"
                          value={editForm.notes}
                          onChange={e => setEditForm(p => ({ ...p, notes: e.target.value }))}/>
                      </div>
                      <div className="flex gap-2">
                        <button onClick={() => saveEdit(entry)} disabled={saving}
                          className="btn-primary text-sm flex-1">
                          {saving ? 'Saving...' : 'Save'}
                        </button>
                        <button onClick={() => setEditingId(null)} className="btn-ghost text-sm">Cancel</button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between bg-bg rounded-xl px-3 py-2">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-sm font-medium text-text">{entry.name}</span>
                          <span className="text-xs text-muted">{entry.dose}{entry.unit}</span>
                          {entry.outOfSchedule && (
                            <span className="text-xs bg-warn/20 text-warn rounded-full px-2 py-0.5">late</span>
                          )}
                          {entry.stat && (
                            <span className="text-xs bg-accent/20 text-accent rounded-full px-2 py-0.5">one-off</span>
                          )}
                        </div>
                        {entry.notes && <div className="text-xs text-muted italic">{entry.notes}</div>}
                      </div>
                      <div className="flex items-center gap-1 shrink-0 ml-2">
                        <button onClick={() => startEdit(entry)} className="btn-ghost p-1">
                          <Pencil size={13}/>
                        </button>
                        <button onClick={() => deleteEntry(uid, 'medicationLog', entry.id)}
                          className="btn-ghost p-1 text-danger">
                          <Trash2 size={13}/>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

function RecentStatDoses({ logs }) {
  const stats = logs
    .filter(l => l.stat)
    .sort((a, b) => (b.date || '').localeCompare(a.date || ''))
    .slice(0, 10)
  if (stats.length === 0) return null
  return (
    <div className="card">
      <div className="card-title">Recent one-off doses</div>
      <div className="space-y-1.5">
        {stats.map(s => (
          <div key={s.id} className="flex items-center justify-between bg-bg rounded-lg p-2 text-sm">
            <div>
              <span className="text-text font-medium">{s.name}</span>
              <span className="text-muted"> · {s.dose}{s.unit}</span>
              {s.notes && <span className="text-muted italic"> · {s.notes}</span>}
            </div>
            <span className="text-xs text-muted">{s.date && format(new Date(s.date), 'd MMM')}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

// ──────────────────────────────────────────────────────────────────────────────
// Levels tab — pharmacokinetic estimation
// ──────────────────────────────────────────────────────────────────────────────
function LevelsTab({ meds, logs }) {
  const [selectedMedId, setSelectedMedId] = useState(meds[0]?.id || '')
  const [windowDays, setWindowDays] = useState(60)

  useEffect(() => {
    // If meds list changes and current selection is gone, pick first
    if (meds.length > 0 && !meds.find(m => m.id === selectedMedId)) {
      setSelectedMedId(meds[0].id)
    }
  }, [meds, selectedMedId])

  if (meds.length === 0) {
    return (
      <div className="card text-center">
        <Activity size={32} className="text-muted mx-auto mb-2"/>
        <p className="text-sm text-muted">No medications with a half-life set.</p>
        <p className="text-xs text-muted">Edit a medication and add its half-life (in hours) to plot estimated levels.</p>
      </div>
    )
  }

  const med = meds.find(m => m.id === selectedMedId) || meds[0]
  const medLogs = logs.filter(l => l.medId === med.id)
  const dose = parseFloat(med.dose) || 0

  const today = format(new Date(), 'yyyy-MM-dd')
  const from = format(new Date(Date.now() - windowDays * 86400000), 'yyyy-MM-dd')
  const points = computeDrugLevel(medLogs, dose, med.halfLifeHours, from, today)

  // Steady state reference (assuming the typical interval the med is taken at)
  let intervalHours = null
  if (med.frequency === 'daily') intervalHours = 24
  else if (med.frequency === 'weekly') intervalHours = 168
  else if (med.frequency === 'specific-days' && med.daysOfWeek?.length > 0) {
    intervalHours = (168 / med.daysOfWeek.length) // average
  }
  const ss = intervalHours ? steadyStateLevel(dose, med.halfLifeHours, intervalHours) : null

  return (
    <div className="space-y-4">
      <div className="card">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-3">
          <div className="md:col-span-2">
            <label className="label">Medication</label>
            <select className="input" value={selectedMedId} onChange={e => setSelectedMedId(e.target.value)}>
              {meds.map(m => <option key={m.id} value={m.id}>{m.name} ({m.dose}{m.unit}, t½ {m.halfLifeHours}h)</option>)}
            </select>
          </div>
          <div>
            <label className="label">Window</label>
            <select className="input" value={windowDays} onChange={e => setWindowDays(parseInt(e.target.value))}>
              <option value={30}>Last 30 days</option>
              <option value={60}>Last 60 days</option>
              <option value={90}>Last 90 days</option>
              <option value={180}>Last 180 days</option>
            </select>
          </div>
        </div>

        <div className="text-sm text-text mb-2">
          Estimated active level (dose-equivalent {med.unit})
        </div>

        {medLogs.length === 0 ? (
          <div className="text-sm text-muted bg-bg rounded-lg p-4">
            No dose log entries yet for {med.name}. Mark a dose as taken to start populating the curve.
          </div>
        ) : (
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={points} margin={{ top: 5, right: 8, bottom: 5, left: 0 }}>
                <CartesianGrid stroke="#334155" strokeDasharray="3 3"/>
                <XAxis dataKey="date" stroke="#94a3b8" fontSize={11}
                  tickFormatter={(d) => format(new Date(d), 'd MMM')}/>
                <YAxis stroke="#94a3b8" fontSize={11}/>
                <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #475569', borderRadius: 8 }}
                  labelStyle={{ color: '#f1f5f9' }}/>
                <Line type="monotone" dataKey="level" stroke="#22d3ee" strokeWidth={2} dot={false} isAnimationActive={false}/>
                {ss && <ReferenceLine y={ss} stroke="#10b981" strokeDasharray="4 4" label={{ value: `Est. steady state ≈ ${ss}`, fill: '#10b981', fontSize: 10, position: 'right' }}/>}
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}

        <p className="text-xs text-muted mt-2">
          One-compartment first-order elimination model: each logged dose decays as C(t) = C₀ × 0.5^(t/t½).
          The dashed line is the theoretical steady-state trough if you dose at a fixed interval.
          This is a simplified estimate — actual plasma levels vary with absorption, distribution and individual factors.
        </p>
      </div>
    </div>
  )
}
