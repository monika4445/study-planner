import { CREDIT_LIMITS, SUBJECT_COLORS, validateSubject } from '../../domain/subjects.js'
import { useForm } from '../../hooks/useForm.js'
import { ColorPicker } from '../form/ColorPicker.jsx'
import { Field } from '../form/Field.jsx'
import { FormShell } from '../form/FormShell.jsx'

export function SubjectForm({ initialValues, submitLabel, onCancel, onSubmit }) {
  const form = useForm({ initialValues, validate: validateSubject, onSubmit })
  return (
    <FormShell form={form} label="Subject" submitLabel={submitLabel} onCancel={onCancel}>
      <Field form={form} name="name" label="Subject name" required autoComplete="off" placeholder="e.g. Calculus II" />
      <div className="form__row">
        <Field form={form} name="teacher" label="Teacher" autoComplete="off" placeholder="e.g. A. Hakobyan" />
        <Field
          form={form}
          name="credits"
          label="Credits"
          required
          inputMode="numeric"
          hint={`A whole number from ${CREDIT_LIMITS.min} to ${CREDIT_LIMITS.max}.`}
        />
      </div>
      <ColorPicker form={form} name="color" label="Color" colors={SUBJECT_COLORS} />
    </FormShell>
  )
}
