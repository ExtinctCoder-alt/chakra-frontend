import { CircularProgress, FormControl, TextField } from '@material-ui/core'
import { Autocomplete } from '@material-ui/lab'
import React, { useEffect, useState } from 'react'
import { useDispatch } from 'react-redux'
import { getAllNodes } from '../../../../redux/actions/Home'
import useStyles from './index.css'
import ErrorBanner from '../ErrorBanner'
import { toApiError } from '../../../utils/apiError'

const NodeSearch = ({ setSelectedNode, selectedNode }) => {
  const [nodes, setNodes] = useState([]) 
  const dispatch = useDispatch()
  const styles = useStyles()
  const [defaultSelectedNode,setDefaultSelectedNode]=React.useState({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    setLoading(true)
    setError(null)
    dispatch(
      getAllNodes(res => {
        setLoading(false)
        // A failed request arrives here as the axios error, which has no status of its own.
        if (res.status !== 200) {
          setError(toApiError(res).message)
          return
        }
        const currentNode = selectedNode
          ? res.data.find(obj => obj.id == selectedNode.substring(1))
          : null
        setDefaultSelectedNode(currentNode || null)
        if (currentNode) setSelectedNode(currentNode.id)
        setNodes(res.data)
      })
    )
  }, [dispatch, attempt])

  const handleChangeParentNode = (event, value) => {
    if (value && value.id) {
      setSelectedNode(value.id)
    } else {
      setSelectedNode('')
    }
  }
  return (
    <FormControl
        className={styles.textfieldControl}
      size='medium'
      variant='outlined'
      required
    >
      {loading && <CircularProgress size={24} aria-label='Loading folders' />}
      {error && (
        <ErrorBanner message={error} onRetry={() => setAttempt(attempt + 1)} />
      )}
      {nodes && nodes.length > 0 && (
        <Autocomplete
        defaultValue={defaultSelectedNode}
            className={styles.textfieldInput}
          options={nodes}
          getOptionLabel={option => option.path}
          renderInput={params => (
            <TextField
                className={styles.textfieldInput}
              margin='dense'
              size='medium'
              {...params}
              label='Folder'
              variant='outlined'
            />
          )}
          onChange={handleChangeParentNode}
        />
      )}
    </FormControl>
  )
}

export default NodeSearch
