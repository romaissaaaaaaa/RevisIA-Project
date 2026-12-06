import { apiRequest } from "./api"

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
  description?: string
}

export const courseService = {
  getAll: () => apiRequest<Course[]>("/courses"),

  create: (data: CourseRequest) =>
    apiRequest<Course>("/courses", {
      method: "POST",
      body: JSON.stringify(data)
    }),

  update: (id: number, data: CourseRequest) =>
    apiRequest<Course>(`/courses/${id}`, {
      method: "PUT",
      body: JSON.stringify(data)
    }),

  delete: (id: number) =>
    apiRequest<void>(`/courses/${id}`, {
      method: "DELETE"
    })
}
