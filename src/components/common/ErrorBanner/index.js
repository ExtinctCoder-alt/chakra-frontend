import Button from '@material-ui/core/Button'
import Alert from '@material-ui/lab/Alert'

export default function ErrorBanner ({ message, onRetry, busy }) {
  return (
    <Alert
      severity='error'
      action={onRetry && (
        <Button color='inherit' size='small' onClick={onRetry} disabled={busy}>
          Retry
        </Button>
      )}
    >
      {message}
    </Alert>
  )
}
