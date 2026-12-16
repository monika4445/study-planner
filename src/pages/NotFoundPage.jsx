import { Link } from 'react-router-dom'
import { PageHeader } from '../components/ui/PageHeader.jsx'
import { StateMessage } from '../components/ui/StateMessage.jsx'

export function NotFoundPage({ what = 'page' }) {
  return (
    <>
      <PageHeader title={`This ${what} was not found`} />
      <StateMessage
        title={`We could not find this ${what}`}
        message={what === 'page' ? 'The link may be wrong.' : `It may have been deleted, or the link is wrong.`}
        action={
          <Link to={what === 'subject' ? '/subjects' : '/assignments'} className="btn btn--primary">
            {what === 'subject' ? 'Go to subjects' : 'Go to assignments'}
          </Link>
        }
      />
    </>
  )
}
