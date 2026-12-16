import { useCallback, useId, useRef, useState } from 'react'

export function useForm({ initialValues, validate, onSubmit }) {
  const idPrefix = useId()
  const [values, setValues] = useState(initialValues)
  const [errors, setErrors] = useState({})
  const [submitError, setSubmitError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const controls = useRef({})
  const submitting = useRef(false)

  const setValue = useCallback((name, value) => {
    setValues((previous) => ({ ...previous, [name]: value }))
    setErrors((previous) => {
      if (!previous[name]) return previous
      const next = { ...previous }
      delete next[name]
      return next
    })
  }, [])

  const field = (name) => ({
    id: `${idPrefix}-${name}`,
    name,
    value: values[name],
    error: errors[name],
    onChange: (event) => setValue(name, event.target.value),
    ref: (element) => {
      controls.current[name] = element
    },
  })

  async function handleSubmit(event) {
    event.preventDefault()
    if (submitting.current) return
    const found = validate(values)
    setErrors(found)
    const firstInvalid = Object.keys(found)[0]
    if (firstInvalid) {
      controls.current[firstInvalid]?.focus()
      return
    }
    setSubmitError('')
    submitting.current = true
    setIsSubmitting(true)
    try {
      await onSubmit(values)
    } catch (error) {
      setSubmitError(error.message || 'Something went wrong. Please try again.')
    } finally {
      submitting.current = false
      setIsSubmitting(false)
    }
  }

  return { values, errors, submitError, isSubmitting, field, setValue, handleSubmit }
}
