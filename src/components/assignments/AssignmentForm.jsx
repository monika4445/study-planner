import { HOURS_LIMITS, PRIORITY_OPTIONS, STATUS_OPTIONS, validateAssignment } from '../../domain/assignments.js'
import { useForm } from '../../hooks/useForm.js'
import { Field } from '../form/Field.jsx'
import { FormShell } from '../form/FormShell.jsx'

export function AssignmentForm({ initialValues, subjects, submitLabel, onCancel, onSubmit }) {
  const subjectIds = new Set(subjects.map((subject) => subject.id))
  const form = useForm({
    initialValues,
    validate: (values) => validateAssignment(values, (id) => subjectIds.has(id)),
    onSubmit,
  })
  const subjectOptions = [
    { value: '', label: 'Choose a subject…', disabled: true },
    ...subjects.map((subject) => ({ value: subject.id, label: subject.name })),
  ]

  return (
    <FormShell form={form} label="Assignment" submitLabel={submitLabel} onCancel={onCancel}>
      <Field form={form} name="title" label="Title" required autoComplete="off" placeholder="e.g. Problem set 8" />
      <div className="form__row">
        <Field form={form} name="subjectId" label="Subject" required as="select" options={subjectOptions} />
        <Field form={form} name="deadline" label="Deadline" required type="date" />
      </div>
      <div className="form__row form__row--three">
        <Field form={form} name="status" label="Status" required as="select" options={STATUS_OPTIONS} />
        <Field form={form} name="priority" label="Priority" required as="select" options={PRIORITY_OPTIONS} />
        <Field
          form={form}
          name="estimatedHours"
          label="Estimated hours"
          inputMode="decimal"
          hint={`From ${HOURS_LIMITS.min} to ${HOURS_LIMITS.max}.`}
        />
      </div>
      <Field
        form={form}
        name="notes"
        label="Notes"
        as="textarea"
        rows={4}
        placeholder="Pages, links, what to hand in…"
      />
    </FormShell>
  )
}
