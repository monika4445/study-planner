import { downloadFile } from '../../lib/downloadFile.js'
import { usePlanner } from '../../hooks/usePlanner.js'
import { ConfirmDelete } from '../ui/ConfirmDelete.jsx'
import { StateMessage } from '../ui/StateMessage.jsx'

function DamagedDataActions({ exportSavedData, resetSavedData }) {
  return (
    <div className="recovery">
      <button
        type="button"
        className="btn btn--secondary"
        onClick={() => downloadFile('study-planner-backup.json', exportSavedData() ?? '')}
      >
        Download a copy of the saved data
      </button>
      <ConfirmDelete
        buttonLabel="Start over"
        question="Delete the damaged data and start again with the demo data?"
        onConfirm={resetSavedData}
      />
    </div>
  )
}

export function PlannerGate({ children }) {
  const { status, error, reload, exportSavedData, resetSavedData } = usePlanner()

  if (status === 'loading') {
    return <StateMessage tone="loading" title="Loading your planner…" />
  }
  if (status === 'error') {
    const canRecover = error.code === 'damaged' && exportSavedData && resetSavedData
    return (
      <StateMessage
        tone="error"
        title="Your planner could not be loaded"
        message={
          canRecover ? `${error.message} Download a copy first if you want to keep it, then start over.` : error.message
        }
        action={
          canRecover ? (
            <DamagedDataActions exportSavedData={exportSavedData} resetSavedData={resetSavedData} />
          ) : (
            <button type="button" className="btn btn--primary" onClick={reload}>
              Try again
            </button>
          )
        }
      />
    )
  }
  return children
}
