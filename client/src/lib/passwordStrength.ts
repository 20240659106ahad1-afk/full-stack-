export type PasswordStrength = 'weak' | 'medium' | 'strong'

export function checkPasswordStrength(password: string): PasswordStrength {
  if (password.length < 8) return 'weak'

  let score = 0
  if (/[a-z]/.test(password)) score++
  if (/[A-Z]/.test(password)) score++
  if (/[0-9]/.test(password)) score++
  if (/[^a-zA-Z0-9]/.test(password)) score++
  if (password.length >= 12) score++

  if (score < 3) return 'weak'
  if (score < 4) return 'medium'
  return 'strong'
}

export function getPasswordFeedback(strength: PasswordStrength): string {
  switch (strength) {
    case 'weak':
      return 'Weak — use 8+ characters with uppercase, lowercase, numbers, and symbols'
    case 'medium':
      return 'Medium — add a symbol or make it longer for a stronger password'
    case 'strong':
      return 'Strong password'
  }
}

export function getPasswordColor(strength: PasswordStrength): string {
  switch (strength) {
    case 'weak':
      return 'danger'
    case 'medium':
      return 'warning'
    case 'strong':
      return 'success'
  }
}
