export function requiredText(value, label, maxLength) {
  const text = String(value ?? '').trim()
  if (!text) return `${label} is required.`
  if (maxLength && text.length > maxLength) return `${label} must be ${maxLength} characters or fewer.`
  return undefined
}

export function optionalText(value, label, maxLength) {
  return String(value ?? '').trim().length > maxLength
    ? `${label} must be ${maxLength} characters or fewer.`
    : undefined
}

export function numberInRange(value, { label, min, max, integer = false, required = false }) {
  const text = String(value ?? '').trim()
  if (!text) return required ? `${label} is required.` : undefined
  const number = Number(text)
  if (!Number.isFinite(number)) return `${label} must be a number, for example ${min + 1}.`
  if (integer && !Number.isInteger(number)) return `${label} must be a whole number.`
  if (number < min || number > max) return `${label} must be between ${min} and ${max}.`
  return undefined
}

export function oneOf(value, options, message) {
  return options.some((option) => option.value === value) ? undefined : message
}

export function collectErrors(checks) {
  return Object.fromEntries(Object.entries(checks).filter(([, message]) => message))
}

export function toOptionalNumber(value) {
  const text = String(value ?? '').trim()
  return text ? Number(text) : null
}
