import { Component } from 'react'
import { StateMessage } from '../ui/StateMessage.jsx'

export class ErrorBoundary extends Component {
  state = { error: null }

  static getDerivedStateFromError(error) {
    return { error }
  }

  componentDidCatch(error, info) {
    console.error('Study Planner crashed while showing this page.', error, info.componentStack)
  }

  render() {
    if (!this.state.error) return this.props.children
    return (
      <StateMessage
        tone="error"
        title="Something went wrong on this page"
        message="Your saved data was not changed. Reload the page, or open another page from the menu."
        action={
          <button type="button" className="btn btn--primary" onClick={() => window.location.reload()}>
            Reload the page
          </button>
        }
      />
    )
  }
}
