export function validateEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

export function validatePassword(password: string): { valid: boolean; errors: string[] } {
  const errors: string[] = []

  if (password.length < 8) errors.push("Password minimal 8 karakter")
  if (!/[A-Z]/.test(password)) errors.push("Harus ada huruf besar")
  if (!/[0-9]/.test(password)) errors.push("Harus ada angka")

  return { valid: errors.length === 0, errors }
}

export function validateName(name: string): boolean {
  return name.trim().length >= 3
}

export function getErrorMessage(error: any): string {
  if (typeof error === "string") return error

  if (error?.response?.data?.message) {
    return error.response.data.message
  }

  if (error?.response?.data?.errors) {
    const errors = error.response.data.errors
    return Object.values(errors).flat().join(", ")
  }

  return "Terjadi kesalahan. Silakan coba lagi."
}
