import { useEffect, useMemo, useState } from 'react'
import {
  LayoutDashboard, BookOpen, Users, FileText, Settings, Bell,
  Plus, Search, Menu, X, ChevronDown, MoreHorizontal,
  CircleCheck, Sparkles, Upload, GraduationCap,
  TrendingUp, ChartNoAxesCombined, UserRound, LogOut,
  Pencil, Trash2, Eye, Check, XCircle,
  ArrowUpRight, CalendarDays, FileQuestion, ShieldCheck,
  Send, SlidersHorizontal
} from 'lucide-react'
import {
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis,
  CartesianGrid, Tooltip, BarChart, Bar
} from 'recharts'
import './App.css'
import AuthScreen from './components/AuthScreen'
import StudentDashboard from './components/StudentDashboard'
import { api, type AuthResponse, type User } from './services/api'

type Page = 'dashboard' | 'courses' | 'students' | 'quizzes' | 'validation' | 'statistics' | 'settings'
type QuizStatus = 'Brouillon' | 'En attente' | 'ValidÃ©' | 'PubliÃ©'

type Course = {
  id: number
  title: string
  subject: string
  students: number
  chapters: number
  color: string
}

type Student = {
  id: number
  name: string
  email: string
  group: string
  progress: number
  average: number
}

type Quiz = {
  id: number
  title: string
  course: string
  questions: number
  date: string
  status: QuizStatus
}

const initialCourses: Course[] = [
  { id: 1, title: 'Introduction Ã  lâ€™intelligence artificielle', subject: 'Informatique', students: 32, chapters: 8, color: 'purple' },
  { id: 2, title: 'Bases de donnÃ©es avancÃ©es', subject: 'Informatique', students: 28, chapters: 6, color: 'blue' },
  { id: 3, title: 'Algorithmique et structures de donnÃ©es', subject: 'Programmation', students: 35, chapters: 10, color: 'orange' },
  { id: 4, title: 'DÃ©veloppement Web', subject: 'Programmation', students: 24, chapters: 7, color: 'green' },
]

const initialStudents: Student[] = [
  { id: 1, name: 'Amine Benali', email: 'amine.benali@email.com', group: 'Groupe A', progress: 85, average: 16.5 },
  { id: 2, name: 'Sarah Haddad', email: 'sarah.haddad@email.com', group: 'Groupe A', progress: 72, average: 14.8 },
  { id: 3, name: 'Yacine Merabet', email: 'yacine.merabet@email.com', group: 'Groupe B', progress: 93, average: 17.2 },
  { id: 4, name: 'Lina Boudiaf', email: 'lina.boudiaf@email.com', group: 'Groupe B', progress: 58, average: 12.5 },
  { id: 5, name: 'Mehdi Kaci', email: 'mehdi.kaci@email.com', group: 'Groupe A', progress: 66, average: 13.9 },
  { id: 6, name: 'Nour Cherif', email: 'nour.cherif@email.com', group: 'Groupe C', progress: 91, average: 18.1 },
]

const initialQuizzes: Quiz[] = [
  { id: 1, title: 'Les fondamentaux de lâ€™IA', course: 'Intelligence artificielle', questions: 15, date: '05/12/2026', status: 'En attente' },
  { id: 2, title: 'ModÃ©lisation relationnelle', course: 'Bases de donnÃ©es', questions: 10, date: '04/12/2026', status: 'PubliÃ©' },
  { id: 3, title: 'Structures conditionnelles', course: 'Algorithmique', questions: 12, date: '03/12/2026', status: 'ValidÃ©' },
  { id: 4, title: 'HTML et CSS', course: 'DÃ©veloppement Web', questions: 8, date: '02/12/2026', status: 'Brouillon' },
]

const chartData = [
  { month: 'Juil.', success: 58, participation: 42 },
  { month: 'AoÃ»t', success: 64, participation: 55 },
  { month: 'Sept.', success: 61, participation: 59 },
  { month: 'Oct.', success: 72, participation: 67 },
  { month: 'Nov.', success: 78, participation: 73 },
  { month: 'DÃ©c.', success: 84, participation: 81 },
]

const initialQuestions = [
  {
    id: 1,
    question: 'Quel est lâ€™objectif principal de lâ€™intelligence artificielle ?',
    choices: ['Remplacer tous les ordinateurs', 'Permettre aux machines de rÃ©aliser des tÃ¢ches intelligentes', 'Augmenter uniquement la mÃ©moire', 'CrÃ©er des rÃ©seaux informatiques'],
    answer: 1
  },
  {
    id: 2,
    question: 'Quâ€™est-ce que le Machine Learning ?',
    choices: ['Un langage de programmation', 'Une mÃ©thode de stockage', 'Un domaine permettant aux systÃ¨mes dâ€™apprendre Ã  partir des donnÃ©es', 'Un systÃ¨me dâ€™exploitation'],
    answer: 2
  },
  {
    id: 3,
    question: 'Quel Ã©lÃ©ment est essentiel pour entraÃ®ner un modÃ¨le ?',
    choices: ['Des donnÃ©es', 'Un Ã©cran', 'Un clavier', 'Un navigateur'],
    answer: 0
  }
]

function App() {
  const [page, setPage] = useState<Page>('dashboard')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const [search, setSearch] = useState('')
  const [courses, setCourses] = useState(initialCourses)
  const [students] = useState(initialStudents)
  const [quizzes, setQuizzes] = useState(initialQuizzes)
  const [modal, setModal] = useState<'course' | 'quiz' | 'student' | null>(null)
  const [editingCourse, setEditingCourse] = useState<Course | null>(null)
  const [editingQuiz, setEditingQuiz] = useState<Quiz | null>(null)
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null)
  const [selectedQuiz, setSelectedQuiz] = useState<Quiz | null>(null)
  const [quizTab, setQuizTab] = useState('Tous')
  const [courseTitle, setCourseTitle] = useState('')
  const [courseSubject, setCourseSubject] = useState('Informatique')
  const [quizTitle, setQuizTitle] = useState('')
  const [quizCourse, setQuizCourse] = useState('Intelligence artificielle')
  const [quizQuestions, setQuizQuestions] = useState(10)
  const [fileName, setFileName] = useState('')
  const [questions] = useState(initialQuestions)
  const [questionIndex, setQuestionIndex] = useState(0)
  const [notice, setNotice] = useState('')
  const [user, setUser] = useState<User | null>(null)
  const [authLoading, setAuthLoading] = useState(true)

  useEffect(() => {
    let cancelled = false

    async function restoreSession() {
      const token = localStorage.getItem('revisia_token')

      if (!token) {
        if (!cancelled) setAuthLoading(false)
        return
      }

      try {
        const currentUser = await api.getMe(token)

        if (cancelled) return
        setUser(currentUser)

        if (currentUser.role.toUpperCase() !== 'STUDENT') {
          try {
            const realCourses = await api.getCourses(token)
            if (!cancelled) setCourses(realCourses)
          } catch (courseError) {
            console.error('Erreur chargement des cours :', courseError)
          }
        } else {
          if (!cancelled) setCourses([])
        }
      } catch (error) {
        console.error('Erreur de session :', error)

        if (!cancelled) {
          localStorage.removeItem('revisia_token')
          localStorage.removeItem('revisia_user')
          setUser(null)
        }
      } finally {
        if (!cancelled) setAuthLoading(false)
      }
    }

    void restoreSession()

    return () => {
      cancelled = true
    }
  }, [])

  const navItems = [
    { id: 'dashboard' as Page, label: 'Tableau de bord', icon: LayoutDashboard },
    { id: 'courses' as Page, label: 'Mes cours', icon: BookOpen },
    { id: 'students' as Page, label: 'Mes Ã©tudiants', icon: Users },
    { id: 'quizzes' as Page, label: 'Quiz', icon: FileQuestion },
    { id: 'validation' as Page, label: 'Validation IA', icon: ShieldCheck },
    { id: 'statistics' as Page, label: 'Statistiques', icon: ChartNoAxesCombined },
  ]

  const filteredCourses = useMemo(
    () => courses.filter(c => `${c.title} ${c.subject}`.toLowerCase().includes(search.toLowerCase())),
    [courses, search]
  )

  const filteredStudents = useMemo(
    () => students.filter(s => `${s.name} ${s.email} ${s.group}`.toLowerCase().includes(search.toLowerCase())),
    [students, search]
  )

  const filteredQuizzes = useMemo(
    () => quizzes.filter(q => {
      const matchesSearch = `${q.title} ${q.course}`.toLowerCase().includes(search.toLowerCase())
      const matchesTab = quizTab === 'Tous' || q.status === quizTab
      return matchesSearch && matchesTab
    }),
    [quizzes, search, quizTab]
  )

  const goTo = (nextPage: Page) => {
    setPage(nextPage)
    setSearch('')
    setSidebarOpen(false)
    setProfileOpen(false)
  }

  const notify = (message: string) => {
    setNotice(message)
    window.setTimeout(() => setNotice(''), 3000)
  }

  const handleLogout = () => {
    localStorage.removeItem('revisia_token')
    localStorage.removeItem('revisia_user')
    setUser(null)
    setCourses([])
    setPage('dashboard')
    setProfileOpen(false)
    setModal(null)
    notify('Vous Ãªtes dÃ©connectÃ©.')
  }

  const openCourseModal = (course?: Course) => {
    setEditingCourse(course || null)
    setCourseTitle(course?.title || '')
    setCourseSubject(course?.subject || 'Informatique')
    setModal('course')
  }

  const saveCourse = () => {
    if (!courseTitle.trim()) return
    if (editingCourse) {
      setCourses(old => old.map(c => c.id === editingCourse.id ? { ...c, title: courseTitle, subject: courseSubject } : c))
      notify('Cours modifiÃ© avec succÃ¨s.')
    } else {
      setCourses(old => [...old, {
        id: Math.max(0, ...old.map(c => c.id)) + 1,
        title: courseTitle,
        subject: courseSubject,
        students: 0,
        chapters: 0,
        color: 'purple'
      }])
      notify('Nouveau cours ajoutÃ©.')
    }
    setModal(null)
  }

  const deleteCourse = (id: number) => {
    if (window.confirm('Supprimer ce cours ?')) {
      setCourses(old => old.filter(c => c.id !== id))
      notify('Cours supprimÃ©.')
    }
  }

  const openQuizModal = (quiz?: Quiz) => {
    setEditingQuiz(quiz || null)
    setQuizTitle(quiz?.title || '')
    setQuizCourse(quiz?.course || 'Intelligence artificielle')
    setQuizQuestions(quiz?.questions || 10)
    setModal('quiz')
  }

  const saveQuiz = () => {
    if (!quizTitle.trim()) return
    if (editingQuiz) {
      setQuizzes(old => old.map(q => q.id === editingQuiz.id
        ? { ...q, title: quizTitle, course: quizCourse, questions: quizQuestions }
        : q))
      notify('Quiz modifiÃ©.')
    } else {
      setQuizzes(old => [...old, {
        id: Math.max(0, ...old.map(q => q.id)) + 1,
        title: quizTitle,
        course: quizCourse,
        questions: quizQuestions,
        date: new Date().toLocaleDateString('fr-FR'),
        status: 'Brouillon'
      }])
      notify('Quiz crÃ©Ã© en brouillon.')
    }
    setModal(null)
  }

  const updateQuizStatus = (id: number, status: QuizStatus) => {
    setQuizzes(old => old.map(q => q.id === id ? { ...q, status } : q))
    notify(`Quiz ${status.toLowerCase()}.`)
  }

  const deleteQuiz = (id: number) => {
    if (window.confirm('Supprimer ce quiz ?')) {
      setQuizzes(old => old.filter(q => q.id !== id))
      notify('Quiz supprimÃ©.')
    }
  }

  const titleMap: Record<Page, string> = {
    dashboard: 'Tableau de bord',
    courses: 'Mes cours',
    students: 'Mes Ã©tudiants',
    quizzes: 'Gestion des quiz',
    validation: 'Validation IA',
    statistics: 'Statistiques',
    settings: 'ParamÃ¨tres'
  }

  const statusClass = (status: QuizStatus) => {
    if (status === 'PubliÃ©') return 'status-published'
    if (status === 'ValidÃ©') return 'status-validated'
    if (status === 'En attente') return 'status-pending'
    return 'status-draft'
  }

  if (authLoading) {
    return (
      <div style={{
        minHeight: '100vh',
        display: 'grid',
        placeItems: 'center',
        fontFamily: 'Inter, Arial, sans-serif',
        color: '#6d5ce8'
      }}>
        Chargement de votre espace RevisIA...
      </div>
    )
  }

  if (!user) {
    return (
      <AuthScreen
        onAuthenticated={(data: AuthResponse) => {
          setUser(data.user)
          setCourses([])

          if (data.user.role.toUpperCase() !== 'STUDENT') {
            api.getCourses(data.token)
              .then(setCourses)
              .catch(error => {
                console.error('Erreur chargement des cours :', error)
              })
          }
        }}
      />
    )
  }

  if (user.role.toUpperCase() === 'STUDENT') {
    return <StudentDashboard user={user} onLogout={handleLogout} />
  }
  return (
    <div className="revisia-app">
      {sidebarOpen && <div className="sidebar-overlay" onClick={() => setSidebarOpen(false)} />}
      <aside className={`sidebar ${sidebarOpen ? 'sidebar-open' : ''}`}>
        <div className="brand">
          <div className="brand-mark"><GraduationCap size={23} /></div>
          <div><strong>RÃ©vis<span>IA</span></strong><small>ESPACE ENSEIGNANT</small></div>
          <button className="mobile-close" onClick={() => setSidebarOpen(false)}><X size={19} /></button>
        </div>

        <div className="sidebar-label">MENU PRINCIPAL</div>
        <nav className="side-nav">
          {navItems.map(item => {
            const Icon = item.icon
            return (
              <button key={item.id} className={`nav-item ${page === item.id ? 'active' : ''}`} onClick={() => goTo(item.id)}>
                <Icon size={19} />
                <span>{item.label}</span>
                {item.id === 'validation' && <span className="nav-count">1</span>}
              </button>
            )
          })}
        </nav>

        <div className="sidebar-label sidebar-label-bottom">ESPACE PERSONNEL</div>
        <button className={`nav-item ${page === 'settings' ? 'active' : ''}`} onClick={() => goTo('settings')}>
          <Settings size={19} /><span>ParamÃ¨tres</span>
        </button>

        <div className="sidebar-help">
          <div className="help-icon"><Sparkles size={19} /></div>
          <strong>Besoin d'aide ?</strong>
          <p>DÃ©couvrez comment utiliser RÃ©visIA efficacement.</p>
          <button onClick={() => notify('Centre dâ€™aide : bientÃ´t disponible.')}>Centre dâ€™aide <ArrowUpRight size={14} /></button>
        </div>

        <div className="sidebar-user">
          <div className="avatar avatar-purple">
            {(user.firstName?.[0] || 'U') + (user.lastName?.[0] || '')}
          </div>
          <div className="sidebar-user-info">
            <strong>{user.firstName} {user.lastName}</strong>
            <small>{user.email}</small>
          </div>
          <MoreHorizontal size={19} />
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <button className="mobile-menu" onClick={() => setSidebarOpen(true)}><Menu size={21} /></button>
            <div className="breadcrumb">Espace enseignant <span>/</span> <strong>{titleMap[page]}</strong></div>
          </div>
          <div className="topbar-actions">
            <div className="topbar-date"><CalendarDays size={16} /> 5 dÃ©cembre 2026</div>
            <button className="icon-button notification-button" onClick={() => goTo('validation')} title="Notifications">
              <Bell size={19} /><i />
            </button>
            <div className="profile-wrapper">
              <button className="profile-button" onClick={() => setProfileOpen(!profileOpen)}>
                <div className="avatar avatar-purple">
                  {(user.firstName?.[0] || 'U') + (user.lastName?.[0] || '')}
                </div>
                <span>
                  <strong>{user.firstName} {user.lastName}</strong>
                  <small>{user.email}</small>
                </span>
                <ChevronDown size={16} />
              </button>
              {profileOpen && (
                <div className="profile-dropdown">
                  <button onClick={() => goTo('settings')}><UserRound size={16} /> Mon profil</button>
                  <button onClick={() => goTo('settings')}><Settings size={16} /> ParamÃ¨tres</button>
                  <button onClick={handleLogout}><LogOut size={16} /> DÃ©connexion</button>
                </div>
              )}
            </div>
          </div>
        </header>

        <div className="page-content">
          {page === 'dashboard' && (
            <>
              <div className="page-heading">
                <div><div className="eyebrow">VOTRE ESPACE DE TRAVAIL</div><h1>Bonjour, {user.firstName} <span className="wave">âœ¦</span></h1><p>Voici un aperÃ§u de votre activitÃ© pÃ©dagogique.</p></div>
                <button className="primary-button" onClick={() => openQuizModal()}><Plus size={18} /> CrÃ©er un quiz</button>
              </div>

              <div className="stats-grid">
                <StatCard icon={<BookOpen />} label="Cours actifs" value={String(courses.length)} change="Vos cours" tone="purple" />
                <StatCard icon={<Users />} label="Ã‰tudiants" value={String(students.length)} change="Inscrits" tone="blue" />
                <StatCard icon={<FileQuestion />} label="Quiz crÃ©Ã©s" value={String(quizzes.length)} change="Tous statuts" tone="orange" />
                <StatCard icon={<TrendingUp />} label="Taux de rÃ©ussite" value="84%" change="+6,2% ce mois" tone="green" />
              </div>

              <div className="dashboard-grid">
                <section className="panel performance-panel">
                  <div className="panel-heading"><div><h2>Ã‰volution des rÃ©sultats</h2><p>Progression du taux de rÃ©ussite</p></div><span className="period-label">6 derniers mois <ChevronDown size={14} /></span></div>
                  <div className="chart-legend"><span><i className="legend-dot purple-dot" /> RÃ©ussite</span><span><i className="legend-dot blue-dot" /> Participation</span></div>
                  <div className="chart-wrap"><ResponsiveContainer width="100%" height="100%"><AreaChart data={chartData} margin={{ top: 12, right: 8, left: -20, bottom: 0 }}><defs><linearGradient id="successFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#7564e8" stopOpacity={0.2} /><stop offset="95%" stopColor="#7564e8" stopOpacity={0} /></linearGradient></defs><CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eeeef4" /><XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#9291a6', fontSize: 12 }} /><YAxis axisLine={false} tickLine={false} tick={{ fill: '#9291a6', fontSize: 12 }} /><Tooltip /><Area type="monotone" dataKey="success" name="RÃ©ussite" stroke="#7564e8" strokeWidth={2.5} fill="url(#successFill)" /><Area type="monotone" dataKey="participation" name="Participation" stroke="#55a8e8" strokeWidth={2} fill="transparent" /></AreaChart></ResponsiveContainer></div>
                </section>

                <section className="panel ai-panel">
                  <div className="ai-panel-top"><div className="ai-icon"><Sparkles size={22} /></div><span className="ai-tag">ASSISTANT IA</span></div>
                  <h2>Votre assistant pÃ©dagogique</h2>
                  <p>Transformez vos supports de cours en quiz interactifs grÃ¢ce Ã  lâ€™intelligence artificielle.</p>
                  <div className="ai-features"><div><CircleCheck size={16} /> GÃ©nÃ©ration de questions</div><div><CircleCheck size={16} /> Choix du niveau de difficultÃ©</div><div><CircleCheck size={16} /> Validation par lâ€™enseignant</div></div>
                  <button className="ai-button" onClick={() => goTo('quizzes')}>CrÃ©er avec lâ€™IA <ArrowUpRight size={16} /></button>
                </section>
              </div>

              <div className="bottom-grid">
                <section className="panel">
                  <div className="panel-heading"><div><h2>Quiz rÃ©cents</h2><p>Suivez l'Ã©tat de vos Ã©valuations</p></div><button className="text-button" onClick={() => goTo('quizzes')}>Voir tout <ArrowUpRight size={14} /></button></div>
                  <div className="recent-list">
                    {quizzes.slice(0, 4).map(q => <div className="recent-row" key={q.id}><div className="recent-file"><FileQuestion size={19} /></div><div className="recent-info"><strong>{q.title}</strong><small>{q.course} Â· {q.questions} questions</small></div><span className={`status-pill ${statusClass(q.status)}`}>{q.status}</span></div>)}
                  </div>
                </section>
                <section className="panel">
                  <div className="panel-heading"><div><h2>ActivitÃ© rÃ©cente</h2><p>RÃ©sumÃ© de votre espace</p></div></div>
                  <div className="activity-list">
                    <Activity icon={<Upload size={16} />} color="purple" title="Espace prÃªt Ã  travailler" detail="Vos cours et quiz sont disponibles" time="Aujourd'hui" />
                    <Activity icon={<ShieldCheck size={16} />} color="green" title="Validation enseignant" detail="Les quiz attendent votre approbation" time="Ã€ vÃ©rifier" />
                    <Activity icon={<Users size={16} />} color="blue" title={`${students.length} Ã©tudiants`} detail="DonnÃ©es de dÃ©monstration" time="Actuel" />
                  </div>
                </section>
              </div>
              <div className="demo-note"><Sparkles size={15} /> Mode dÃ©monstration : les chiffres et les donnÃ©es affichÃ©s sont des exemples locaux, en attendant la connexion au backend.</div>
            </>
          )}

          {page === 'courses' && (
            <>
              <PageHeading eyebrow="CONTENU PÃ‰DAGOGIQUE" title="Mes cours" description="Organisez vos matiÃ¨res et vos supports pÃ©dagogiques." action={<button className="primary-button" onClick={() => openCourseModal()}><Plus size={18} /> Ajouter un cours</button>} />
              <div className="toolbar"><div className="search-box"><Search size={18} /><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Rechercher un cours..." /></div><span className="results-count">{filteredCourses.length} cours</span></div>
              <div className="courses-grid">
                {filteredCourses.map(course => <div className="course-card" key={course.id}><div className={`course-icon ${course.color}`}><BookOpen size={23} /></div><div className="course-actions"><button onClick={() => openCourseModal(course)} title="Modifier"><Pencil size={16} /></button><button onClick={() => deleteCourse(course.id)} title="Supprimer"><Trash2 size={16} /></button></div><span className="course-subject">{course.subject}</span><h3>{course.title}</h3><div className="course-meta"><span><Users size={15} /> {course.students} Ã©tudiants</span><span><FileText size={15} /> {course.chapters} chapitres</span></div><div className="course-card-bottom"><span>Supports pÃ©dagogiques</span><button onClick={() => notify('La gestion des fichiers sera connectÃ©e au backend.')}>GÃ©rer <ArrowUpRight size={14} /></button></div></div>)}
                {filteredCourses.length === 0 && <EmptyState title="Aucun cours trouvÃ©" text="Essayez une autre recherche ou ajoutez un cours." />}
              </div>
            </>
          )}

          {page === 'students' && (
            <>
              <PageHeading eyebrow="SUIVI PÃ‰DAGOGIQUE" title="Mes Ã©tudiants" description="Consultez les profils et suivez la progression de vos Ã©tudiants." />
              <div className="stats-grid compact-stats"><StatCard icon={<Users />} label="Total Ã©tudiants" value={String(students.length)} change="Tous groupes" tone="purple" /><StatCard icon={<TrendingUp />} label="Progression moyenne" value="77,5%" change="DonnÃ©es simulÃ©es" tone="green" /><StatCard icon={<GraduationCap />} label="Moyenne gÃ©nÃ©rale" value="15,5/20" change="DonnÃ©es simulÃ©es" tone="blue" /></div>
              <div className="panel table-panel"><div className="table-toolbar"><div className="search-box"><Search size={18} /><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Rechercher un Ã©tudiant..." /></div><button className="outline-button" onClick={() => notify('Filtres supplÃ©mentaires bientÃ´t disponibles.')}><SlidersHorizontal size={16} /> Filtrer</button></div>
                <div className="table-scroll"><table><thead><tr><th>Ã‰TUDIANT</th><th>GROUPE</th><th>PROGRESSION</th><th>MOYENNE</th><th>DÃ‰TAILS</th></tr></thead><tbody>
                  {filteredStudents.map(s => <tr key={s.id}><td><div className="student-cell"><div className={`avatar student-avatar avatar-${s.id % 3}`}>{s.name.split(' ').map(n => n[0]).join('').slice(0, 2)}</div><div><strong>{s.name}</strong><small>{s.email}</small></div></div></td><td><span className="group-label">{s.group}</span></td><td><div className="progress-cell"><div className="progress-track"><div style={{ width: `${s.progress}%` }} /></div><span>{s.progress}%</span></div></td><td><strong>{s.average.toFixed(1)}/20</strong></td><td><button className="table-action" onClick={() => { setSelectedStudent(s); setModal('student') }}><Eye size={17} /></button></td></tr>)}
                </tbody></table></div>
                {filteredStudents.length === 0 && <EmptyState title="Aucun Ã©tudiant trouvÃ©" text="Modifiez votre recherche." />}
                <div className="table-footer">Affichage de {filteredStudents.length} Ã©tudiant(s) <span>DonnÃ©es de dÃ©monstration</span></div>
              </div>
            </>
          )}

          {page === 'quizzes' && (
            <>
              <PageHeading eyebrow="Ã‰VALUATIONS" title="Gestion des quiz" description="CrÃ©ez, organisez et suivez vos Ã©valuations." action={<button className="primary-button" onClick={() => openQuizModal()}><Plus size={18} /> Nouveau quiz</button>} />
              <div className="toolbar"><div className="search-box"><Search size={18} /><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Rechercher un quiz..." /></div></div>
              <div className="tabs">{['Tous', 'Brouillon', 'En attente', 'ValidÃ©', 'PubliÃ©'].map(tab => <button key={tab} className={quizTab === tab ? 'tab-active' : ''} onClick={() => setQuizTab(tab)}>{tab}<span>{tab === 'Tous' ? quizzes.length : quizzes.filter(q => q.status === tab).length}</span></button>)}</div>
              <div className="panel table-panel"><div className="table-scroll"><table><thead><tr><th>NOM DU QUIZ</th><th>COURS</th><th>QUESTIONS</th><th>DATE</th><th>STATUT</th><th>ACTIONS</th></tr></thead><tbody>
                {filteredQuizzes.map(q => <tr key={q.id}><td><div className="quiz-name"><div className="quiz-mini-icon"><FileQuestion size={17} /></div><strong>{q.title}</strong></div></td><td>{q.course}</td><td>{q.questions} questions</td><td>{q.date}</td><td><span className={`status-pill ${statusClass(q.status)}`}>{q.status}</span></td><td><div className="row-actions"><button title="PrÃ©visualiser" onClick={() => { setSelectedQuiz(q); goTo('validation') }}><Eye size={16} /></button><button title="Modifier" onClick={() => openQuizModal(q)}><Pencil size={16} /></button><button title="Supprimer" onClick={() => deleteQuiz(q.id)}><Trash2 size={16} /></button></div></td></tr>)}
              </tbody></table></div>{filteredQuizzes.length === 0 && <EmptyState title="Aucun quiz" text="Aucun rÃ©sultat pour ce filtre." />}</div>
              <div className="demo-note"><Sparkles size={15} /> Les quiz sont enregistrÃ©s localement dans cette dÃ©monstration. La gÃ©nÃ©ration IA rÃ©elle sera connectÃ©e au backend.</div>
            </>
          )}

          {page === 'validation' && (
            <>
              <PageHeading eyebrow="CONTRÃ”LE PÃ‰DAGOGIQUE" title="Validation IA" description="Lâ€™IA propose, lâ€™enseignant dÃ©cide. VÃ©rifiez les questions avant publication." />
              <div className="validation-banner"><div className="validation-banner-icon"><Sparkles size={22} /></div><div><strong>Gardez le contrÃ´le sur vos Ã©valuations</strong><p>Chaque question gÃ©nÃ©rÃ©e doit Ãªtre vÃ©rifiÃ©e et approuvÃ©e par vous avant sa publication.</p></div><span className="status-pill status-pending">1 Ã  vÃ©rifier</span></div>
              <div className="validation-layout">
                <section className="panel validation-main"><div className="panel-heading"><div><h2>PrÃ©visualisation des questions</h2><p>Exemple de quiz gÃ©nÃ©rÃ© par lâ€™IA</p></div><span className="ai-tag">PROPOSITION IA</span></div>
                  <div className="question-navigation">{questions.map((q, i) => <button key={q.id} className={questionIndex === i ? 'question-nav-active' : ''} onClick={() => setQuestionIndex(i)}>Question {i + 1}</button>)}</div>
                  {questions[questionIndex] && <div className="question-editor"><div className="question-number">QUESTION {questionIndex + 1} / {questions.length}</div><h3>{questions[questionIndex].question}</h3><div className="answer-list">{questions[questionIndex].choices.map((choice, i) => <div className={`answer-option ${questions[questionIndex].answer === i ? 'answer-correct' : ''}`} key={i}><span className="answer-letter">{String.fromCharCode(65 + i)}</span><span>{choice}</span>{questions[questionIndex].answer === i && <span className="correct-label"><Check size={14} /> Bonne rÃ©ponse</span>}</div>)}</div><button className="outline-button edit-question" onClick={() => notify('Lâ€™Ã©dition avancÃ©e des questions sera ajoutÃ©e dans la prochaine Ã©tape.')}><Pencil size={15} /> Modifier la question</button></div>}
                  <div className="question-pagination"><button className="outline-button" disabled={questionIndex === 0} onClick={() => setQuestionIndex(i => i - 1)}>PrÃ©cÃ©dent</button><span>{questionIndex + 1} sur {questions.length}</span><button className="outline-button" disabled={questionIndex === questions.length - 1} onClick={() => setQuestionIndex(i => i + 1)}>Suivant</button></div>
                </section>
                <section className="panel validation-side"><h2>DÃ©cision de lâ€™enseignant</h2><p>AprÃ¨s vÃ©rification, choisissez le statut de cette proposition.</p><div className="decision-info"><div><span>Questions proposÃ©es</span><strong>{questions.length}</strong></div><div><span>Bonne rÃ©ponse indiquÃ©e</span><strong>{questions.length}/{questions.length}</strong></div><div><span>Statut</span><strong className="pending-text">En attente</strong></div></div><button className="approve-button" onClick={() => { const target = selectedQuiz || quizzes.find(q => q.status === 'En attente'); if (target) updateQuizStatus(target.id, 'ValidÃ©'); else notify('Aucun quiz en attente Ã  valider.') }}><Check size={17} /> Approuver le quiz</button><button className="reject-button" onClick={() => { const target = selectedQuiz || quizzes.find(q => q.status === 'En attente'); if (target) updateQuizStatus(target.id, 'Brouillon'); else notify('Aucun quiz en attente Ã  rejeter.') }}><XCircle size={17} /> Refuser la proposition</button><button className="publish-button" onClick={() => { const target = selectedQuiz || quizzes.find(q => q.status === 'ValidÃ©'); if (target?.status === 'ValidÃ©') updateQuizStatus(target.id, 'PubliÃ©'); else notify('Validez dâ€™abord un quiz avant de le publier.') }}><Send size={16} /> Publier un quiz validÃ©</button><small className="validation-disclaimer">La publication est possible uniquement aprÃ¨s validation.</small></section>
              </div>
              <div className="demo-note"><Sparkles size={15} /> Les questions affichÃ©es sont des exemples. La gÃ©nÃ©ration automatique sera reliÃ©e au service IA ultÃ©rieurement.</div>
            </>
          )}

          {page === 'statistics' && (
            <>
              <PageHeading eyebrow="ANALYSE PÃ‰DAGOGIQUE" title="Statistiques" description="Analysez les rÃ©sultats et la progression de vos Ã©tudiants." />
              <div className="stats-grid"><StatCard icon={<TrendingUp />} label="Taux de rÃ©ussite" value="84%" change="+6,2% ce mois" tone="green" /><StatCard icon={<Users />} label="Participation" value="81%" change="DonnÃ©es simulÃ©es" tone="blue" /><StatCard icon={<GraduationCap />} label="Moyenne gÃ©nÃ©rale" value="15,5/20" change="DonnÃ©es simulÃ©es" tone="purple" /><StatCard icon={<FileQuestion />} label="Quiz publiÃ©s" value={String(quizzes.filter(q => q.status === 'PubliÃ©').length)} change="Sur vos quiz" tone="orange" /></div>
              <div className="statistics-grid"><section className="panel"><div className="panel-heading"><div><h2>RÃ©sultats par mois</h2><p>Taux de rÃ©ussite et participation</p></div></div><div className="large-chart"><ResponsiveContainer width="100%" height="100%"><BarChart data={chartData}><CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eeeef4" /><XAxis dataKey="month" axisLine={false} tickLine={false} /><YAxis axisLine={false} tickLine={false} /><Tooltip /><Bar dataKey="success" name="RÃ©ussite" fill="#7564e8" radius={[5, 5, 0, 0]} /><Bar dataKey="participation" name="Participation" fill="#55a8e8" radius={[5, 5, 0, 0]} /></BarChart></ResponsiveContainer></div></section>
                <section className="panel"><div className="panel-heading"><div><h2>Progression des Ã©tudiants</h2><p>RÃ©partition par niveau</p></div></div><div className="level-list"><Level label="TrÃ¨s bonne progression" count={students.filter(s => s.progress >= 85).length} total={students.length} color="green" /><Level label="Progression satisfaisante" count={students.filter(s => s.progress >= 65 && s.progress < 85).length} total={students.length} color="purple" /><Level label="Ã€ accompagner" count={students.filter(s => s.progress < 65).length} total={students.length} color="orange" /></div><div className="statistics-footnote">RÃ©partition calculÃ©e sur les donnÃ©es de dÃ©monstration.</div></section></div>
            </>
          )}

          {page === 'settings' && (
            <>
              <PageHeading eyebrow="PERSONNALISATION" title="ParamÃ¨tres" description="GÃ©rez les informations et les prÃ©fÃ©rences de votre espace." />
              <div className="settings-layout"><div className="settings-menu"><button className="settings-menu-active"><UserRound size={17} /> Profil enseignant</button><button onClick={() => notify('PrÃ©fÃ©rences bientÃ´t disponibles.')}><SlidersHorizontal size={17} /> PrÃ©fÃ©rences</button><button onClick={() => notify('Notifications bientÃ´t disponibles.')}><Bell size={17} /> Notifications</button><button onClick={() => notify('SÃ©curitÃ© bientÃ´t disponible.')}><ShieldCheck size={17} /> SÃ©curitÃ©</button></div>
                <section className="panel settings-panel"><div className="panel-heading"><div><h2>Profil enseignant</h2><p>Informations gÃ©nÃ©rales de votre compte</p></div></div><div className="profile-edit-header"><div className="avatar avatar-purple profile-large">{(user.firstName?.[0] || 'U') + (user.lastName?.[0] || '')}</div><div><strong>{user.firstName} {user.lastName}</strong><p>{user.email}</p><button className="text-button" onClick={() => notify('Modification de photo bientÃ´t disponible.')}>Changer la photo</button></div></div><div className="settings-form"><label>Nom complet<input defaultValue="Enseignant" /></label><label>Adresse e-mail<input type="email" defaultValue="enseignant@universite.dz" /></label><label>Ã‰tablissement<input defaultValue="UniversitÃ©" /></label><label>SpÃ©cialitÃ©<input defaultValue="Informatique" /></label><button className="primary-button" onClick={() => notify('Profil de dÃ©monstration : modifications non enregistrÃ©es.')}>Enregistrer les modifications</button></div><div className="settings-separator" /><h3>PrÃ©fÃ©rences de notification</h3><ToggleRow title="Notifications des quiz" description="Recevoir une alerte lorsquâ€™un quiz nÃ©cessite une validation." /><ToggleRow title="ActivitÃ© des Ã©tudiants" description="Recevoir un rÃ©sumÃ© de lâ€™activitÃ© pÃ©dagogique." /><ToggleRow title="Suggestions de lâ€™IA" description="Recevoir des suggestions pour amÃ©liorer vos quiz." /></section></div>
            </>
          )}
        </div>
      </main>

      {modal === 'course' && <Modal title={editingCourse ? 'Modifier le cours' : 'Ajouter un cours'} onClose={() => setModal(null)}><div className="modal-form"><label>Nom du cours<input value={courseTitle} onChange={e => setCourseTitle(e.target.value)} placeholder="Ex. Intelligence artificielle" /></label><label>MatiÃ¨re<select value={courseSubject} onChange={e => setCourseSubject(e.target.value)}><option>Informatique</option><option>Programmation</option><option>MathÃ©matiques</option><option>RÃ©seaux</option><option>Autre</option></select></label><div className="modal-actions"><button className="outline-button" onClick={() => setModal(null)}>Annuler</button><button className="primary-button" onClick={saveCourse}>{editingCourse ? 'Enregistrer' : 'Ajouter le cours'}</button></div></div></Modal>}

      {modal === 'quiz' && <Modal title={editingQuiz ? 'Modifier le quiz' : 'CrÃ©er un quiz'} onClose={() => setModal(null)}><div className="modal-form"><label>Titre du quiz<input value={quizTitle} onChange={e => setQuizTitle(e.target.value)} placeholder="Ex. Ã‰valuation chapitre 1" /></label><label>Cours associÃ©<select value={quizCourse} onChange={e => setQuizCourse(e.target.value)}>{courses.map(c => <option key={c.id}>{c.title}</option>)}</select></label><label>Nombre de questions<input type="number" min="5" max="20" value={quizQuestions} onChange={e => setQuizQuestions(Math.max(5, Math.min(20, Number(e.target.value))))} /></label><div className="upload-zone"><input type="file" accept=".pdf" onChange={e => setFileName(e.target.files?.[0]?.name || '')} /><Upload size={20} /><strong>{fileName || 'Importer un support PDF'}</strong><small>Format PDF Â· La gÃ©nÃ©ration IA sera activÃ©e ultÃ©rieurement</small></div><div className="modal-actions"><button className="outline-button" onClick={() => setModal(null)}>Annuler</button><button className="primary-button" onClick={saveQuiz}>{editingQuiz ? 'Enregistrer' : 'CrÃ©er le quiz'}</button></div></div></Modal>}

      {modal === 'student' && selectedStudent && <Modal title="Profil Ã©tudiant" onClose={() => setModal(null)}><div className="student-detail"><div className="avatar avatar-purple profile-large">{selectedStudent.name.split(' ').map(n => n[0]).join('').slice(0, 2)}</div><h3>{selectedStudent.name}</h3><p>{selectedStudent.email}</p><div className="student-detail-stats"><div><span>Groupe</span><strong>{selectedStudent.group}</strong></div><div><span>Progression</span><strong>{selectedStudent.progress}%</strong></div><div><span>Moyenne</span><strong>{selectedStudent.average.toFixed(1)}/20</strong></div></div></div></Modal>}

      {notice && <div className="toast"><CircleCheck size={17} /> {notice}</div>}
    </div>
  )
}

function StatCard({ icon, label, value, change, tone }: { icon: React.ReactNode, label: string, value: string, change: string, tone: string }) {
  return <div className="stat-card"><div className={`stat-icon ${tone}`}>{icon}</div><div className="stat-label">{label}</div><div className="stat-value">{value}</div><div className="stat-change">{change}</div></div>
}

function PageHeading({ eyebrow, title, description, action }: { eyebrow: string, title: string, description: string, action?: React.ReactNode }) {
  return <div className="page-heading"><div><div className="eyebrow">{eyebrow}</div><h1>{title}</h1><p>{description}</p></div>{action}</div>
}

function Activity({ icon, color, title, detail, time }: { icon: React.ReactNode, color: string, title: string, detail: string, time: string }) {
  return <div className="activity-row"><div className={`activity-icon ${color}`}>{icon}</div><div className="activity-info"><strong>{title}</strong><small>{detail}</small></div><span>{time}</span></div>
}

function EmptyState({ title, text }: { title: string, text: string }) {
  return <div className="empty-state"><div><Search size={22} /></div><strong>{title}</strong><p>{text}</p></div>
}

function Modal({ title, onClose, children }: { title: string, onClose: () => void, children: React.ReactNode }) {
  return <div className="modal-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) onClose() }}><div className="modal-card"><div className="modal-heading"><h2>{title}</h2><button onClick={onClose}><X size={19} /></button></div>{children}</div></div>
}

function Level({ label, count, total, color }: { label: string, count: number, total: number, color: string }) {
  return <div className="level-item"><div className="level-label"><span>{label}</span><strong>{count}</strong></div><div className="level-track"><div className={color} style={{ width: `${total ? count / total * 100 : 0}%` }} /></div></div>
}

function ToggleRow({ title, description }: { title: string, description: string }) {
  const [enabled, setEnabled] = useState(true)
  return <div className="toggle-row"><div><strong>{title}</strong><p>{description}</p></div><button className={`toggle-switch ${enabled ? 'toggle-on' : ''}`} onClick={() => setEnabled(!enabled)} aria-label={title}><span /></button></div>
}

export default App



