import { useEffect, useState } from 'react'
import { BookOpen, ClipboardList, Clock3, LogOut, GraduationCap, RefreshCw } from 'lucide-react'
import { api, type User, type Quiz } from '../services/api'

type Props = {
  user: User
  onLogout: () => void
}

export default function StudentDashboard({ user, onLogout }: Props) {
  const [quizzes, setQuizzes] = useState<Quiz[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  async function loadQuizzes() {
    setLoading(true)
    setError('')
    try {
      const data = await api.getAvailableQuizzes()
      setQuizzes(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Impossible de charger les quiz.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void loadQuizzes()
  }, [])

  const cardStyle = {
    background: '#fff',
    border: '1px solid #e9edf2',
    borderRadius: 16,
    padding: 22,
  }

  return (
    <div style={{ minHeight: '100vh', background: '#f6f8fb', fontFamily: 'Inter, Arial, sans-serif', color: '#20243a' }}>
      <header style={{
        height: 72, background: '#fff', borderBottom: '1px solid #e9edf2',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '0 5%', gap: 16,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ width: 40, height: 40, borderRadius: 12, background: '#16856b', color: '#fff', display: 'grid', placeItems: 'center', fontWeight: 800 }}>R</div>
          <div>
            <strong style={{ fontSize: 19 }}>RevisIA</strong>
            <div style={{ color: '#16856b', fontSize: 11, fontWeight: 700, letterSpacing: 1 }}>ESPACE ÉTUDIANT</div>
          </div>
        </div>
        <button onClick={onLogout} style={{
          display: 'flex', alignItems: 'center', gap: 8, border: '1px solid #e5e7eb',
          background: '#fff', borderRadius: 9, padding: '10px 14px', cursor: 'pointer', color: '#555',
        }}><LogOut size={16} /> Déconnexion</button>
      </header>

      <main style={{ maxWidth: 1120, margin: '0 auto', padding: '42px 22px' }}>
        <div style={{ marginBottom: 30 }}>
          <div style={{ color: '#16856b', fontWeight: 700, fontSize: 12, letterSpacing: 1 }}>MON ESPACE D’APPRENTISSAGE</div>
          <h1 style={{ fontSize: 30, margin: '10px 0 8px' }}>Bonjour {user.firstName} !</h1>
          <p style={{ color: '#788094', margin: 0 }}>Retrouvez vos évaluations et avancez à votre rythme.</p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 16, marginBottom: 30 }}>
          <div style={cardStyle}>
            <BookOpen color="#16856b" size={23} />
            <div style={{ color: '#788094', fontSize: 13, marginTop: 14 }}>Quiz disponibles</div>
            <strong style={{ fontSize: 28 }}>{loading ? '—' : quizzes.length}</strong>
          </div>
          <div style={cardStyle}>
            <ClipboardList color="#635bdb" size={23} />
            <div style={{ color: '#788094', fontSize: 13, marginTop: 14 }}>Mes évaluations</div>
            <strong style={{ fontSize: 28 }}>—</strong>
            <div style={{ color: '#9a9eaa', fontSize: 11 }}>Historique à connecter</div>
          </div>
          <div style={cardStyle}>
            <GraduationCap color="#d18a35" size={23} />
            <div style={{ color: '#788094', fontSize: 13, marginTop: 14 }}>Ma progression</div>
            <strong style={{ fontSize: 28 }}>—</strong>
            <div style={{ color: '#9a9eaa', fontSize: 11 }}>Statistiques à connecter</div>
          </div>
        </div>

        <section style={cardStyle}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', marginBottom: 20 }}>
            <div>
              <h2 style={{ margin: 0, fontSize: 20 }}>Quiz disponibles</h2>
              <p style={{ color: '#788094', fontSize: 13, margin: '7px 0 0' }}>Les évaluations publiées par vos enseignants.</p>
            </div>
            <button onClick={() => void loadQuizzes()} disabled={loading} style={{
              display: 'flex', alignItems: 'center', gap: 7, border: '1px solid #e5e7eb',
              borderRadius: 9, padding: '9px 12px', background: '#fff', cursor: 'pointer',
            }}><RefreshCw size={15} /> Actualiser</button>
          </div>

          {loading ? (
            <p style={{ color: '#788094' }}>Chargement des quiz...</p>
          ) : error ? (
            <div style={{ padding: 16, borderRadius: 10, background: '#fff5f4', color: '#b54736', fontSize: 13 }}>
              {error}
            </div>
          ) : quizzes.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '38px 15px', background: '#f8fafb', borderRadius: 12 }}>
              <Clock3 size={30} color="#9aa3b2" />
              <h3 style={{ marginBottom: 7 }}>Aucun quiz disponible pour le moment</h3>
              <p style={{ color: '#788094', fontSize: 13, margin: 0 }}>Les quiz validés et publiés par vos enseignants apparaîtront ici.</p>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 14 }}>
              {quizzes.map(quiz => (
                <article key={quiz.id} style={{ border: '1px solid #e9edf2', borderRadius: 12, padding: 17 }}>
                  <div style={{ color: '#16856b', fontSize: 11, fontWeight: 700, letterSpacing: .7 }}>ÉVALUATION</div>
                  <h3 style={{ fontSize: 16, margin: '9px 0' }}>{quiz.title}</h3>
                  <p style={{ color: '#788094', fontSize: 13, margin: '0 0 8px' }}>{quiz.courseTitle || 'Cours'}</p>
                  <p style={{ color: '#788094', fontSize: 12, margin: 0 }}>{quiz.numberOfQuestions} questions · {quiz.difficulty}</p>
                  <div style={{ marginTop: 15, padding: 10, background: '#f1f8f5', borderRadius: 8, color: '#16856b', fontSize: 12, fontWeight: 600 }}>
                    Publié par votre enseignant
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <p style={{ textAlign: 'center', color: '#9a9eaa', fontSize: 12, marginTop: 28 }}>
          RevisIA · Apprendre, s’évaluer et progresser.
        </p>
      </main>
    </div>
  )
}
