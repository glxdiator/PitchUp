import { useCallback, useMemo, useState } from 'react'
import { runRules } from '../utils/validators'

/**
 * Form state with real-time inline validation.
 *
 * A field is validated as it is typed, but its error is only *shown* once the user has
 * touched it (or tried to submit). That way a form does not open covered in red warnings
 * about fields nobody has filled in yet, while still correcting a mistake immediately.
 *
 * @param initialValues  starting values, keyed by field name
 * @param schema         { fieldName: [rule, rule, ...] } from utils/validators
 */
export function useForm(initialValues, schema = {}) {
  const [values, setValues] = useState(initialValues)
  const [touched, setTouched] = useState({})
  const [submitAttempted, setSubmitAttempted] = useState(false)

  // Every field's error, recomputed on each keystroke.
  const errors = useMemo(() => {
    const result = {}
    for (const [field, rules] of Object.entries(schema)) {
      const error = runRules(rules, values[field] ?? '', values)
      if (error) result[field] = error
    }
    return result
  }, [values, schema])

  const isValid = Object.keys(errors).length === 0

  /** The error to render under a field: hidden until that field has been engaged with. */
  const errorFor = useCallback(
    (field) => (touched[field] || submitAttempted ? errors[field] || '' : ''),
    [errors, touched, submitAttempted],
  )

  const setValue = useCallback((field, value) => {
    setValues((current) => ({ ...current, [field]: value }))
  }, [])

  const setAllValues = useCallback((next) => {
    setValues((current) => ({ ...current, ...next }))
  }, [])

  const handleChange = useCallback((event) => {
    const { name, type, checked, value } = event.target
    setValues((current) => ({ ...current, [name]: type === 'checkbox' ? checked : value }))
  }, [])

  const handleBlur = useCallback((event) => {
    const { name } = event.target
    setTouched((current) => ({ ...current, [name]: true }))
  }, [])

  /**
   * Wrap a submit handler so it only runs on a valid form. On an invalid one every error
   * becomes visible at once, so nothing is silently blocking the button.
   */
  const handleSubmit = useCallback(
    (onValid) => (event) => {
      event.preventDefault()
      setSubmitAttempted(true)
      if (Object.keys(errors).length > 0) return
      onValid(values)
    },
    [errors, values],
  )

  const reset = useCallback(
    (next = initialValues) => {
      setValues(next)
      setTouched({})
      setSubmitAttempted(false)
    },
    [initialValues],
  )

  /** Everything a FormField needs for one field, in one spread. */
  const fieldProps = useCallback(
    (name) => ({
      name,
      value: values[name] ?? '',
      onChange: handleChange,
      onBlur: handleBlur,
      error: errorFor(name),
    }),
    [values, handleChange, handleBlur, errorFor],
  )

  return {
    values,
    errors,
    isValid,
    touched,
    submitAttempted,
    setValue,
    setAllValues,
    handleChange,
    handleBlur,
    handleSubmit,
    errorFor,
    fieldProps,
    reset,
  }
}
