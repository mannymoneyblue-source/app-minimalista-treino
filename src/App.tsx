import { useEffect, useMemo, useState } from 'react'
import { Activity, BarChart3, CalendarDays, ChevronRight, Clock3, Dumbbell, Flame, LayoutDashboard, Menu, Moon, Plus, Settings, Sun, Target, TimerReset, TrendingUp, X, Check, Pause, Play, RotateCcw } from 'lucide-react'

type Exercise = { id: number; name: string; category: string; unit: string }
type Entry = { id: number; name: string; sets: number; reps: number[]; date: string }

const initialExercises: Exercise[] = []

function readSaved<T,>(key: string, fallback: T): T {
  try { const value = localStorage.getItem(key); return value ? JSON.parse(value) as T : fallback }
  catch { return fallback }
}
const navItems = [
  { id: 'home', label: 'Painel', icon: LayoutDashboard },
  { id: 'workout', label: 'Treino', icon: Activity },
  { id: 'exercises', label: 'Exercícios', icon: Dumbbell },
  { id: 'plans', label: 'Rotinas', icon: CalendarDays },
  { id: 'history', label: 'Histórico', icon: Clock3 },
  { id: 'stats', label: 'Estatísticas', icon: BarChart3 },
  { id: 'goals', label: 'Metas', icon: Target },
]

export default function App() {
  const [page, setPage] = useState('home')
  const [dark, setDark] = useState(true)
  const [collapsed, setCollapsed] = useState(false)
  const [exercises, setExercises] = useState<Exercise[]>(() => readSaved('training-exercises', initialExercises))
  const [entries, setEntries] = useState<Entry[]>(() => readSaved('training-entries', []))
  const [showExerciseForm, setShowExerciseForm] = useState(false)
  const [name, setName] = useState('')
  const [category, setCategory] = useState('Força')
  const [unit, setUnit] = useState('Repetições')
  const [selected, setSelected] = useState<number | null>(null)
  const [sets, setSets] = useState(3)
  const [repValues, setRepValues] = useState<string[]>(['10', '10', '8'])
  const [rest, setRest] = useState(60)
  const [seconds, setSeconds] = useState(60)
  const [timerRunning, setTimerRunning] = useState(false)
  const [activeSet, setActiveSet] = useState(0)
  const [completedSets, setCompletedSets] = useState<boolean[]>([])
  const [workoutFinished, setWorkoutFinished] = useState(false)

  useEffect(() => { localStorage.setItem('training-exercises', JSON.stringify(exercises)) }, [exercises])
  useEffect(() => { localStorage.setItem('training-entries', JSON.stringify(entries)) }, [entries])
  useEffect(() => {
    if (!timerRunning) return
    const interval = window.setInterval(() => setSeconds(value => Math.max(0, value - 1)), 1000)
    return () => window.clearInterval(interval)
  }, [timerRunning])
  useEffect(() => {
    if (timerRunning && seconds === 0) {
      setTimerRunning(false)
      setActiveSet(current => Math.min(current + 1, sets - 1))
    }
  }, [seconds, timerRunning, sets])

  const today = new Date().toLocaleDateString('pt-PT', { weekday: 'long', day: 'numeric', month: 'long' })
  const totalReps = useMemo(() => entries.reduce((sum, entry) => sum + entry.reps.reduce((a, b) => a + b, 0), 0), [entries])
  const selectedExercise = exercises.find(item => item.id === selected)

  function addExercise(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim()) return
    setExercises(old => [...old, { id: Date.now(), name: name.trim(), category, unit }])
    setName('')
    setShowExerciseForm(false)
  }

  function resetWorkout(exerciseId: number | null) {
    setSelected(exerciseId)
    setActiveSet(0)
    setCompletedSets([])
    setWorkoutFinished(false)
    setTimerRunning(false)
    setSeconds(rest)
    setRepValues(Array.from({ length: sets }, (_, index) => repValues[index] ?? ''))
  }

  function changeSetCount(value: number) {
    const next = Math.max(1, Math.min(30, value || 1))
    setSets(next)
    setRepValues(old => Array.from({ length: next }, (_, index) => old[index] ?? ''))
    setCompletedSets([])
    setActiveSet(0)
    setWorkoutFinished(false)
    setTimerRunning(false)
  }

  function markSetDone() {
    const currentValue = Number((repValues[activeSet] ?? '').replace(',', '.'))
    if (!Number.isFinite(currentValue) || currentValue < 0 || repValues[activeSet]?.trim() === '') {
      window.alert('Introduz as repetições desta série antes de a marcar como feita.')
      return
    }
    const nextCompleted = [...completedSets]
    nextCompleted[activeSet] = true
    setCompletedSets(nextCompleted)
    if (activeSet === sets - 1) {
      setWorkoutFinished(true)
      setTimerRunning(false)
      return
    }
    setSeconds(rest)
    if (rest === 0) setActiveSet(activeSet + 1)
    else setTimerRunning(true)
  }

  function saveWorkout() {
    if (!selectedExercise || !workoutFinished) return
    const values = repValues.map(value => Number(value.replace(',', '.')))
    if (values.some(value => !Number.isFinite(value) || value < 0)) {
      window.alert('Confirma os valores de repetições de todas as séries.')
      return
    }
    setEntries(old => [{ id: Date.now(), name: selectedExercise.name, sets: values.length, reps: values, date: new Date().toLocaleDateString('pt-PT') }, ...old])
    resetWorkout(null)
    setPage('history')
  }

  const pageTitle = navItems.find(item => item.id === page)?.label ?? 'Definições'

  return <div className={dark ? 'app dark' : 'app light'}>
    <aside className={`sidebar ${collapsed ? 'collapsed' : ''}`}>
      <div className="brand"><div className="brand-mark"><Activity size={21}/></div>{!collapsed && <div><strong>Treino</strong><span>DIÁRIO PESSOAL</span></div>}<button className="icon-button collapse" onClick={() => setCollapsed(!collapsed)} aria-label="Recolher menu"><Menu size={19}/></button></div>
      <div className="nav-caption">MENU PRINCIPAL</div>
      <nav>{navItems.map(item => <button key={item.id} className={`nav-item ${page === item.id ? 'active' : ''}`} onClick={() => setPage(item.id)} title={item.label}><item.icon size={19}/>{!collapsed && <span>{item.label}</span>}</button>)}</nav>
      <div className="sidebar-bottom"><div className="offline"><span className="online-dot"/>{!collapsed && <span>Modo local</span>}</div><button className="nav-item" onClick={() => setDark(!dark)}>{dark ? <Sun size={19}/> : <Moon size={19}/>}{!collapsed && <span>{dark ? 'Tema claro' : 'Tema escuro'}</span>}</button><button className="nav-item" onClick={() => setPage('settings')}><Settings size={19}/>{!collapsed && <span>Definições</span>}</button></div>
    </aside>

    <main className="main">
      <header className="topbar"><div><div className="eyebrow">{today}</div><h1>{pageTitle}</h1></div><div className="top-actions"><span className="local-pill"><span className="online-dot"/> Offline disponível</span><div className="avatar">M</div></div></header>

      {page === 'home' && <section className="content"><div className="welcome"><div><span className="eyebrow">O TEU ESPAÇO DE TREINO</span><h2>Consistência acima de tudo.</h2><p>Um passo de cada vez. Cada sessão conta.</p></div><button className="primary-button" onClick={() => setPage('workout')}><Plus size={18}/> Iniciar treino</button></div>
        <div className="stat-grid"><Stat icon={<Dumbbell/>} label="Treinos registados" value={String(entries.length)} hint="Sessões concluídas"/><Stat icon={<Flame/>} label="Repetições totais" value={String(totalReps)} hint="Registadas por ti"/><Stat icon={<TrendingUp/>} label="Exercícios" value={String(exercises.length)} hint="Na tua biblioteca"/><Stat icon={<Target/>} label="Metas ativas" value="0" hint="Define quando quiseres"/></div>
        <div className="section-grid"><div className="panel"><div className="panel-heading"><div><h3>Atividade recente</h3><p>Os teus últimos treinos</p></div><button className="text-button" onClick={() => setPage('history')}>Ver histórico <ChevronRight size={15}/></button></div>{entries.length === 0 ? <Empty icon={<CalendarDays/>} title="Ainda não há treinos" text="Quando terminares a tua primeira sessão, ela aparecerá aqui."/> : <div className="entry-list">{entries.slice(0,4).map(entry => <div className="entry" key={entry.id}><div className="entry-icon"><Dumbbell size={18}/></div><div className="entry-info"><strong>{entry.name}</strong><span>{entry.date} · {entry.sets} séries</span></div><b>{entry.reps.reduce((a,b)=>a+b,0)} reps</b></div>)}</div>}</div>
          <div className="panel quick-panel"><div className="panel-heading"><div><h3>Acesso rápido</h3><p>Continua de onde quiseres</p></div></div><button className="quick-action" onClick={() => setPage('exercises')}><span className="quick-icon"><Dumbbell/></span><span><b>Adicionar exercício</b><small>Cria a tua biblioteca pessoal</small></span><ChevronRight/></button><button className="quick-action" onClick={() => setPage('plans')}><span className="quick-icon"><CalendarDays/></span><span><b>Organizar rotina</b><small>Prepara as próximas sessões</small></span><ChevronRight/></button><button className="quick-action" onClick={() => setPage('goals')}><span className="quick-icon"><Target/></span><span><b>Definir uma meta</b><small>Acompanha o teu progresso</small></span><ChevronRight/></button></div></div>
      </section>}

      {page === 'exercises' && <section className="content"><div className="page-intro"><div><h2>A tua biblioteca</h2><p>Começa do zero. Adiciona apenas os exercícios que utilizas.</p></div><button className="primary-button" onClick={() => setShowExerciseForm(true)}><Plus size={18}/> Novo exercício</button></div>{exercises.length === 0 ? <Empty icon={<Dumbbell/>} title="Biblioteca vazia" text="Ainda não adicionaste exercícios. Usa o botão «Novo exercício» para criar o primeiro."/> : <div className="exercise-grid">{exercises.map(ex => <div className="exercise-card" key={ex.id}><div className="exercise-symbol"><Dumbbell/></div><div><b>{ex.name}</b><p>{ex.category} · {ex.unit}</p></div></div>)}</div>}</section>}

      {page === 'workout' && <section className="content narrow"><div className="page-intro"><div><h2>Sessão de treino</h2><p>Marca cada série como concluída. O descanso começa automaticamente.</p></div></div><div className="panel form-panel">
        <label>Exercício<select value={selected ?? ''} onChange={e => resetWorkout(Number(e.target.value) || null)}><option value="">Seleciona um exercício</option>{exercises.map(ex => <option key={ex.id} value={ex.id}>{ex.name}</option>)}</select></label>
        {exercises.length === 0 && <p className="form-note">A tua biblioteca está vazia. <button className="inline-link" onClick={() => setPage('exercises')}>Adiciona um exercício primeiro.</button></p>}
        {selectedExercise && <>
          <label>Séries previstas<input type="number" min="1" max="30" value={sets} onChange={e => changeSetCount(Number(e.target.value))}/></label>
          <div className="set-list"><div className="set-list-heading"><b>As tuas séries</b><small>{completedSets.filter(Boolean).length} de {sets} concluídas</small></div>
            {Array.from({ length: sets }, (_, index) => <div className={`set-row ${completedSets[index] ? 'set-done' : activeSet === index ? 'set-active' : ''}`} key={index}>
              <div className="set-number">{completedSets[index] ? <Check size={17}/> : index + 1}</div>
              <label>Série {index + 1}<input type="text" inputMode="decimal" pattern="[0-9]+([.,][0-9]+)?" placeholder="Ex.: 10 ou 10,5" value={repValues[index] ?? ''} disabled={completedSets[index] || activeSet !== index || timerRunning} onChange={e => {const value = e.target.value; if (/^[0-9]*([.,][0-9]*)?$/.test(value)) setRepValues(old => old.map((item, i) => i === index ? value : item))}}/></label>
              {completedSets[index] ? <span className="set-status">Feita</span> : activeSet === index ? <button className="primary-button set-done-button" disabled={timerRunning} onClick={markSetDone}><Check size={16}/> Marcar feita</button> : <span className="set-status">À espera</span>}
            </div>)}
          </div>
          {workoutFinished ? <div className="workout-complete"><Check size={22}/><div><b>Exercício concluído!</b><p>Terminaste todas as {sets} séries.</p></div></div> : <div className="timer-box"><div><span className="eyebrow">DESCANSO ENTRE SÉRIES</span><div className="timer-value"><TimerReset size={22}/>{String(Math.floor(seconds/60)).padStart(2,'0')}:{String(seconds%60).padStart(2,'0')}</div><small>{timerRunning ? 'A próxima série será desbloqueada no fim do descanso.' : 'O temporizador inicia quando marcares uma série como feita.'}</small></div><div className="timer-controls"><button className="secondary-button" onClick={() => {setTimerRunning(false);setSeconds(rest)}}><RotateCcw size={15}/> Repor</button>{activeSet > 0 && seconds > 0 && <><button className="secondary-button" onClick={() => setSeconds(value => Math.max(0, value - 10))}>Avançar 10s</button><button className="secondary-button" onClick={() => {setTimerRunning(false);setSeconds(0);setActiveSet(current => Math.min(current + 1, sets - 1))}}>Pular descanso</button></>}{timerRunning && <button className="secondary-button" onClick={() => setTimerRunning(false)}><Pause size={15}/> Pausar</button>}{!timerRunning && seconds > 0 && activeSet > 0 && <button className="primary-button" onClick={() => setTimerRunning(true)}><Play size={15}/> Retomar</button>}</div></div>}
          <label>Descanso entre séries (segundos)<input type="number" min="0" max="3600" value={rest} onChange={e => {const value = Math.max(0, Number(e.target.value) || 0); setRest(value); if (!timerRunning) setSeconds(value)}}/></label>
          <button className="primary-button full" disabled={!workoutFinished} onClick={saveWorkout}>Concluir e guardar treino</button>
        </>}
      </div></section>}

      {page === 'history' && <section className="content"><div className="page-intro"><div><h2>O teu percurso</h2><p>Calendário e registos das sessões concluídas.</p></div></div><div className="panel"><div className="panel-heading"><div><h3>Treinos registados</h3><p>{entries.length} sessões guardadas nesta sessão</p></div></div>{entries.length === 0 ? <Empty icon={<Clock3/>} title="O histórico está vazio" text="Os treinos que guardares serão apresentados aqui."/> : <div className="entry-list">{entries.map(entry => <div className="entry" key={entry.id}><div className="entry-icon"><Dumbbell/></div><div className="entry-info"><strong>{entry.name}</strong><span>{entry.date} · {entry.sets} séries · {entry.reps.join(' / ')} reps</span></div><b>{entry.reps.reduce((a,b)=>a+b,0)} reps</b></div>)}</div>}</div></section>}

      {['plans','stats','goals','settings'].includes(page) && <section className="content"><div className="panel placeholder-panel"><div className="placeholder-icon">{page === 'plans' ? <CalendarDays/> : page === 'stats' ? <BarChart3/> : page === 'goals' ? <Target/> : <Settings/>}</div><h2>{page === 'plans' ? 'Rotinas personalizadas' : page === 'stats' ? 'Estatísticas de evolução' : page === 'goals' ? 'Metas pessoais' : 'Definições'}</h2><p>Esta área será construída na próxima fase. A estrutura já está preparada.</p></div></section>}
    </main>

    {showExerciseForm && <div className="modal-backdrop" onMouseDown={e => {if(e.target === e.currentTarget) setShowExerciseForm(false)}}><form className="modal" onSubmit={addExercise}><div className="modal-heading"><div><span className="eyebrow">BIBLIOTECA PESSOAL</span><h2>Novo exercício</h2></div><button type="button" className="icon-button" onClick={() => setShowExerciseForm(false)}><X/></button></div><label>Nome do exercício<input autoFocus value={name} onChange={e => setName(e.target.value)} placeholder="Ex.: Flexões" required/></label><label>Categoria<select value={category} onChange={e => setCategory(e.target.value)}><option>Força</option><option>Resistência</option><option>Explosividade</option><option>Mobilidade</option><option>Cardio</option><option>Reflexos e agilidade</option><option>Hipertrofia</option></select></label><label>Unidade de registo<select value={unit} onChange={e => setUnit(e.target.value)}><option>Repetições</option><option>Tempo</option><option>Distância</option></select></label><div className="modal-actions"><button type="button" className="secondary-button" onClick={() => setShowExerciseForm(false)}>Cancelar</button><button className="primary-button" type="submit">Guardar exercício</button></div></form></div>}
  </div>
}

function Stat({icon,label,value,hint}:{icon:React.ReactNode;label:string;value:string;hint:string}) { return <div className="stat-card"><div className="stat-top"><span>{label}</span><div className="stat-icon">{icon}</div></div><strong>{value}</strong><small>{hint}</small></div> }
function Empty({icon,title,text}:{icon:React.ReactNode;title:string;text:string}) { return <div className="empty-state"><div className="empty-icon">{icon}</div><b>{title}</b><p>{text}</p></div> }
