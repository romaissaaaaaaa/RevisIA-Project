const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:8082').replace(/\/$/, '')

export type User = {
  id: number
  firstName: string
  lastName: string
  email: string
  role: 'ADMIN' | 'TEACHER' | 'STUDENT' | string
  createdAt: string
}

export type AuthResponse = {
  token: string
  tokenType: string
  expiresIn: number
  user: User
}

export type Course = {
  id: number
  title: string
  subject: string
  students: number
  chapters: number
  color: string
  description: string | null
  createdAt: string
}

export type CourseRequest = {
  title: string
  subject: string
  description: string
}

export type Quiz = {
  id: number
  title: string
  difficulty: string
  numberOfQuestions: number
  status: 'PENDING' | 'VALIDATED' | 'REJECTED'
  courseId: number
  courseTitle: string
  teacherId: number
  createdAt: string
}

export type QuizRequest = {
  title: string
  difficulty: string
  numberOfQuestions: number
  courseId: number
}

export type TeacherRequest = {
  firstName: string
  lastName: string
  email: string
  password: string
}

function saveSession(data: AuthResponse) {
  localStorage.setItem('revisia_token', data.token)
  localStorage.setItem('revisia_user', JSON.stringify(data.user))
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
  token?: string
): Promise<T> {
  const normalizedPath = path.startsWith('/api/')
    ? path
    : `/api${path.startsWith('/') ? path : `/${path}`}`

  const headers = new Headers(options.headers)
  const authToken = token || localStorage.getItem('revisia_token')

  if (options.body && !(options.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json')
  }

  if (authToken) {
    headers.set('Authorization', `Bearer ${authToken}`)
  }

  const response = await fetch(`${API_URL}${normalizedPath}`, {
    ...options,
    headers,
  })

  if (!response.ok) {
    const message = await response.text()
    throw new Error(message || `Erreur HTTP ${response.status}`)
  }

  if (response.status === 204) {
    return undefined as T
  }

  return response.json() as Promise<T>
}

export const api = {
  login: async (email: string, password: string) => {
    const result = await apiRequest<AuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    })
    saveSession(result)
    return result
  },

  register: async (
    firstName: string,
    lastName: string,
    email: string,
    password: string,
    confirmPassword: string
  ) => {
    const result = await apiRequest<AuthResponse>('/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        firstName,
        lastName,
        email,
        password,
        confirmPassword,
      }),
    })
    saveSession(result)
    return result
  },

  getMe: (token?: string) =>
    apiRequest<User>('/auth/me', {}, token),

  getCourses: (token?: string) =>
    apiRequest<Course[]>('/courses', {}, token),

  createCourse: (data: CourseRequest, token?: string) =>
    apiRequest<Course>('/courses', {
      method: 'POST',
      body: JSON.stringify(data),
    }, token),

  updateCourse: (id: number, data: CourseRequest, token?: string) =>
    apiRequest<Course>(`/courses/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }, token),

  deleteCourse: (id: number, token?: string) =>
    apiRequest<void>(`/courses/${id}`, {
      method: 'DELETE',
    }, token),

  getTeacherQuizzes: (token?: string) =>
    apiRequest<Quiz[]>('/quizzes', {}, token),

  getAvailableQuizzes: (token?: string) =>
    apiRequest<Quiz[]>('/quizzes/available', {}, token),

  createQuiz: (data: QuizRequest, token?: string) =>
    apiRequest<Quiz>('/quizzes', {
      method: 'POST',
      body: JSON.stringify(data),
    }, token),

  validateQuiz: (id: number, token?: string) =>
    apiRequest<Quiz>(`/quizzes/${id}/validate`, {
      method: 'PUT',
    }, token),

  rejectQuiz: (id: number, token?: string) =>
    apiRequest<Quiz>(`/quizzes/${id}/reject`, {
      method: 'PUT',
    }, token),

  createTeacher: (data: TeacherRequest, token?: string) =>
    apiRequest<User>('/admin/teachers', {
      method: 'POST',
      body: JSON.stringify(data),
    }, token),
}