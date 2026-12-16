import { Link } from 'react-router-dom'
import { useDocumentTitle } from '../../hooks/useDocumentTitle.js'
import { useGoBack } from '../../hooks/useReturnPath.js'

const isPlainClick = (event) =>
  event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey

function BackLink({ to, label, returns }) {
  const goBack = useGoBack(to)
  function handleClick(event) {
    if (!returns || !isPlainClick(event)) return
    event.preventDefault()
    goBack()
  }
  return (
    <Link className="back-link" to={to} onClick={handleClick}>
      <span aria-hidden="true">←</span> {label}
    </Link>
  )
}

export function PageHeader({ title, description, actions, back }) {
  useDocumentTitle(title)
  return (
    <header className="page-header">
      {back && <BackLink {...back} />}
      <div className="page-header__row">
        <div>
          <h1 className="page-header__title" tabIndex={-1}>
            {title}
          </h1>
          {description && <p className="page-header__description">{description}</p>}
        </div>
        {actions && <div className="page-header__actions">{actions}</div>}
      </div>
    </header>
  )
}
