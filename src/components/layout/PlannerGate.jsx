import { usePlanner } from '../../hooks/usePlanner.js'
import { StateMessage } from '../ui/StateMessage.jsx'

export function PlannerGate({ children }) {
  const { status, error, reload } = usePlanner()

  if (status === 'loading') {
    return <StateMessage tone="loading" title="Loading your planner…" />
  }
  if (status === 'error') {
    return (
      <StateMessage
        tone="error"
        title="Your planner could not be loaded"
        message={error.message}
        action={
          <button type="button" className="btn btn--primary" onClick={reload}>
            Try again
          </button>
        }
      />
    )
  }
  return children
}
