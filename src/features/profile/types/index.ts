export interface InputsProfile {
  name: string
  image: string
}

export interface UserProfile {
  id: number
  name: string
  email: string
  image: string | null
  created_at: string
  updated_at: string
}
