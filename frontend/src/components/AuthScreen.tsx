import { useState, type FormEvent } from 'react'
import { api, type AuthResponse } from '../services/api'
import { GraduationCap, BookOpen, ArrowLeft, LockKeyhole } from 'lucide-react'

type AuthScreenProps = {
  onAuthenticated: (data: AuthResponse) => void
}

type Portal = 'TEACHER' | 'STUDENT'

export default function AuthScreen({ onAuthenticated }: AuthScreenProps) {
  const [portal, setPortal] = useState<Portal>('TEACHER')
  const [isRegister, setIsRegister] = useState(false)
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')

    if (isRegister && password !== confirmPassword) {
      setError('Les mots de passe ne correspondent pas.')
      return
    }

    setLoading(true)

    try {
      const result = isRegister
        ? await api.register(firstName, lastName, email, password, confirmPassword)
        : await api.login(email, password)

      const role = result.user.role.toUpperCase()
      const allowed = portal === 'STUDENT'
        ? role === 'STUDENT'
        : role === 'TEACHER' || role === 'ADMIN'

      if (!allowed) {
        localStorage.removeItem('revisia_token')
        localStorage.removeItem('revisia_user')
        setError(
          portal === 'STUDENT'
            ? 'Ce compte n’est pas un compte étudiant. Choisissez l’espace enseignant.'
            : 'Ce compte n’est pas un compte enseignant. Choisissez l’espace étudiant.'
        )
        return
      }

      onAuthenticated(result)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Une erreur est survenue.')
    } finally {
      setLoading(false)
    }
  }

  const inputStyle = {
    width: '100%',
    padding: '13px 15px',
    border: '1px solid #e5e7eb',
    borderRadius: '10px',
    fontSize: '14px',
    outline: 'none',
    boxSizing: 'border-box' as const,
    background: '#fff',
  }

  const primary = portal === 'TEACHER' ? '#635bdb' : '#16856b'

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '28px 18px',
      background: 'linear-gradient(135deg, #f4f3ff 0%, #f7fafc 55%, #eef8f5 100%)',
      fontFamily: 'Inter, Arial, sans-serif',
    }}>
      <div style={{ width: '100%', maxWidth: '900px' }}>
        <div style={{ textAlign: 'center', marginBottom: '30px' }}>
          <div style={{
            width: 54, height: 54, margin: '0 auto 12px',
            borderRadius: 16, background: '#292544', color: '#fff',
            display: 'grid', placeItems: 'center', fontSize: 25, fontWeight: 800,
          }}>R</div>
          <h1 style={{ margin: 0, color: '#211d3b', fontSize: 32 }}>RevisIA</h1>
          <p style={{ color: '#77748b', marginTop: 8 }}>
            La plateforme intelligente d’évaluation pédagogique
          </p>
        </div>

        {!isRegister && (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
            gap: 16, marginBottom: 22,
          }}>
            {([
              { id: 'TEACHER' as Portal, title: 'Espace enseignant', desc: 'Gérez vos cours, vos étudiants et vos évaluations.', icon: GraduationCap, color: '#635bdb' },
              { id: 'STUDENT' as Portal, title: 'Espace étudiant', desc: 'Accédez à vos quiz et suivez votre progression.', icon: BookOpen, color: '#16856b' },
            ]).map(item => {
              const Icon = item.icon
              const active = portal === item.id
              return (
                <button key={item.id} type="button" onClick={() => {
                  setPortal(item.id)
                  setError('')
                }} style={{
                  textAlign: 'left', padding: 22, borderRadius: 16,
                  border: active ? `2px solid ${item.color}` : '1px solid #e5e7eb',
                  background: '#fff', cursor: 'pointer',
                  boxShadow: active ? '0 8px 24px rgba(30, 30, 70, 0.09)' : 'none',
                }}>
                  <div style={{
                    width: 44, height: 44, borderRadius: 12,
                    display: 'grid', placeItems: 'center',
                    background: `${item.color}15`, color: item.color,
                    marginBottom: 14,
                  }}><Icon size={23} /></div>
                  <strong style={{ display: 'block', color: '#292544', fontSize: 16 }}>{item.title}</strong>
                  <span style={{ display: 'block', color: '#77748b', fontSize: 13, lineHeight: 1.6, marginTop: 7 }}>{item.desc}</span>
                  <span style={{ display: 'block', color: item.color, fontSize: 12, fontWeight: 700, marginTop: 12 }}>
                    {active ? 'ESPACE SÉLECTIONNÉ ✓' : 'Choisir cet espace →'}
                  </span>
                </button>
              )
            })}
          </div>
        )}

        <div style={{
          width: '100%', maxWidth: 470, margin: '0 auto',
          background: '#fff', padding: '30px',
          borderRadius: 18, boxShadow: '0 15px 50px rgba(31,25,75,0.08)',
          boxSizing: 'border-box',
        }}>
          <div style={{ marginBottom: 22 }}>
            {isRegister && (
              <button type="button" onClick={() => {
                setIsRegister(false)
                setError('')
              }} style={{
                display: 'flex', alignItems: 'center', gap: 7,
                border: 0, background: 'none', color: '#77748b',
                cursor: 'pointer', padding: 0, marginBottom: 18,
              }}><ArrowLeft size={16} /> Retour à la connexion</button>
            )}
            <h2 style={{ margin: 0, color: '#292544', fontSize: 21 }}>
              {isRegister ? 'Créer un compte étudiant' : portal === 'TEACHER' ? 'Connexion enseignant' : 'Connexion étudiant'}
            </h2>
            <p style={{ color: '#85829a', fontSize: 13, marginTop: 8 }}>
              {isRegister
                ? 'Créez votre compte pour accéder à vos évaluations.'
                : portal === 'TEACHER'
                  ? 'Connectez-vous à votre espace pédagogique.'
                  : 'Connectez-vous pour retrouver vos quiz et résultats.'}
            </p>
          </div>

          <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 15 }}>
            {isRegister && (
              <>
                <div>
                  <label style={{ display: 'block', marginBottom: 7, fontSize: 13, fontWeight: 600 }}>Prénom</label>
                  <input style={inputStyle} value={firstName} onChange={e => setFirstName(e.target.value)} placeholder="Votre prénom" required />
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: 7, fontSize: 13, fontWeight: 600 }}>Nom</label>
                  <input style={inputStyle} value={lastName} onChange={e => setLastName(e.target.value)} placeholder="Votre nom" required />
                </div>
              </>
            )}

            <div>
              <label style={{ display: 'block', marginBottom: 7, fontSize: 13, fontWeight: 600 }}>Adresse e-mail</label>
              <input style={inputStyle} type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="exemple@email.com" required />
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: 7, fontSize: 13, fontWeight: 600 }}>Mot de passe</label>
              <input style={inputStyle} type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Votre mot de passe" minLength={8} required />
            </div>

            {isRegister && (
              <div>
                <label style={{ display: 'block', marginBottom: 7, fontSize: 13, fontWeight: 600 }}>Confirmer le mot de passe</label>
                <input style={inputStyle} type="password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} placeholder="Confirmez le mot de passe" minLength={8} required />
              </div>
            )}

            {error && (
              <div style={{
                padding: 12, borderRadius: 9, background: '#fff1f2',
                color: '#be123c', fontSize: 13, overflowWrap: 'anywhere',
              }}>{error}</div>
            )}

            <button type="submit" disabled={loading} style={{
              marginTop: 4, padding: 14, border: 0, borderRadius: 10,
              background: loading ? '#aaa' : primary, color: '#fff',
              fontSize: 14, fontWeight: 700, cursor: loading ? 'wait' : 'pointer',
            }}>
              {loading ? 'Veuillez patienter...' : isRegister ? 'Créer mon compte' : 'Se connecter'}
            </button>
          </form>

          {portal === 'STUDENT' && (
            <p style={{ textAlign: 'center', marginTop: 22, fontSize: 13, color: '#77748b' }}>
              {isRegister ? 'Vous avez déjà un compte ?' : 'Vous êtes nouveau sur RevisIA ?'}
              {' '}
              <button type="button" onClick={() => {
                setIsRegister(!isRegister)
                setError('')
              }} style={{
                border: 0, background: 'none', color: primary,
                fontWeight: 700, cursor: 'pointer',
              }}>{isRegister ? 'Se connecter' : 'Créer un compte'}</button>
            </p>
          )}

          {portal === 'TEACHER' && (
            <p style={{
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              gap: 7, color: '#85829a', fontSize: 12, marginTop: 20,
            }}><LockKeyhole size={14} /> Accès réservé aux comptes enseignants et administrateurs</p>
          )}
        </div>

        <p style={{ textAlign: 'center', color: '#9996a8', fontSize: 12, marginTop: 24 }}>
          © 2026 RevisIA · Intelligence artificielle au service de l’apprentissage
        </p>
      </div>
    </div>
  )
}
