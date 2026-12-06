import { apiRequest } from "./api"

export type User = {
  id: number
  firstName: string
  lastName: string
  email: string
  role: string
  createdAt: string
}

type AuthResponse = {
  token: string
  tokenType: string
  expiresIn: number
  user: User
}

export async function login(email: string, password: string) {
  const result = await apiRequest<AuthResponse>("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password })
  })

  localStorage.setItem("revisia_token", result.token)
  localStorage.setItem("revisia_user", JSON.stringify(result.user))

  return result.user
}

export async function register(data: {
  firstName: string
  lastName: string
  email: string
  password: string
  confirmPassword: string
}) {
  const result = await apiRequest<AuthResponse>("/auth/register", {
    method: "POST",
    body: JSON.stringify(data)
  })

  localStorage.setItem("revisia_token", result.token)
  localStorage.setItem("revisia_user", JSON.stringify(result.user))

  return result.user
}

export async function getCurrentUser() {
  return apiRequest<User>("/auth/me")
}

export function logout() {
  localStorage.removeItem("revisia_token")
  localStorage.removeItem("revisia_user")
}
