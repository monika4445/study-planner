import { useNavigate, useParams } from 'react-router-dom'
import { SubjectForm } from '../components/subjects/SubjectForm.jsx'
import { PageHeader } from '../components/ui/PageHeader.jsx'
import { EMPTY_SUBJECT_VALUES, subjectToValues, valuesToSubject } from '../domain/subjects.js'
import { usePlanner } from '../hooks/usePlanner.js'
import { useGoBack } from '../hooks/useReturnPath.js'
import { NotFoundPage } from './NotFoundPage.jsx'

export function SubjectEditorPage() {
  const { subjectId } = useParams()
  const navigate = useNavigate()
  const { subjectsById, saveSubject } = usePlanner()
  const subject = subjectId ? subjectsById.get(subjectId) : null
  const backTo = subject ? `/subjects/${subject.id}` : '/subjects'
  const goBack = useGoBack(backTo)

  if (subjectId && !subject) return <NotFoundPage what="subject" />

  return (
    <>
      <PageHeader
        title={subject ? 'Edit subject' : 'New subject'}
        description={subject ? subject.name : 'Add a course you study this semester.'}
        back={{ to: backTo, label: subject ? subject.name : 'All subjects' }}
      />
      <SubjectForm
        key={subjectId ?? 'new'}
        initialValues={subject ? subjectToValues(subject) : EMPTY_SUBJECT_VALUES}
        submitLabel={subject ? 'Save changes' : 'Add subject'}
        onCancel={goBack}
        onSubmit={async (values) => {
          const saved = await saveSubject(valuesToSubject(values), subject?.id)
          if (subject) goBack()
          else navigate(`/subjects/${saved.id}`, { replace: true })
        }}
      />
    </>
  )
}
