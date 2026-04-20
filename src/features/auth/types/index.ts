export interface InputsLogin {
  email: string
  password: string
}

export interface InputsRegister {
  name: string
  email: string
  password: string
  reenter: string
}

export interface InputsDelete {
  id: string | undefined
  email: string
  password: string
  reenter?: string
  check?: boolean
}
