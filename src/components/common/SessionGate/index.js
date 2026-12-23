import { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import PromiseAction from '../../../../redux/actions/Login/promiseAction'
import ErrorBanner from '../ErrorBanner'

// A failed re-check never takes the screen away from someone who is
// already logged in.
export default function SessionGate ({ children }) {
  const dispatch = useDispatch()
  const { loggedIn, sessionError } = useSelector(state => state.login)

  const [retrying, setRetrying] = useState(false)

  const retry = () => {
    setRetrying(true)
    dispatch(PromiseAction(null)).then(() => setRetrying(false))
  }

  if (!sessionError || loggedIn === true) return children

  return (
    <ErrorBanner
      message={sessionError}
      onRetry={retry}
      busy={retrying}
    />
  )
}
