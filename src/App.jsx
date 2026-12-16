import { Navigate, Route, Routes } from 'react-router-dom'
import { AppLayout } from './components/layout/AppLayout.jsx'
import { AssignmentEditorPage } from './pages/AssignmentEditorPage.jsx'
import { AssignmentsPage } from './pages/AssignmentsPage.jsx'
import { NotFoundPage } from './pages/NotFoundPage.jsx'
import { SubjectDetailsPage } from './pages/SubjectDetailsPage.jsx'
import { SubjectEditorPage } from './pages/SubjectEditorPage.jsx'
import { SubjectsPage } from './pages/SubjectsPage.jsx'

export default function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<Navigate to="/assignments" replace />} />
        <Route path="assignments" element={<AssignmentsPage />} />
        <Route path="assignments/new" element={<AssignmentEditorPage />} />
        <Route path="assignments/:assignmentId/edit" element={<AssignmentEditorPage />} />
        <Route path="subjects" element={<SubjectsPage />} />
        <Route path="subjects/new" element={<SubjectEditorPage />} />
        <Route path="subjects/:subjectId" element={<SubjectDetailsPage />} />
        <Route path="subjects/:subjectId/edit" element={<SubjectEditorPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}
