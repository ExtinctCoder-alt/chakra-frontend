import { useState } from 'react'
import { useDispatch } from 'react-redux'
import { publishPage } from '../../redux/actions/Edit'
import { useToast } from './toastProvider'
import { getErrorMessage } from '../utils/apiError'

const PUBLISH_SUCCESS = 200
const DRAFT_NOT_FOUND = 404

export const usePublishPage = pageId => {
  const dispatch = useDispatch()
  const { generateToast } = useToast()
  const [publishing, setPublishing] = useState(false)

  const showToast = status => {
    if (status === PUBLISH_SUCCESS) {
      generateToast('success', 'Published Page successfully')
    } else {
      const message = getErrorMessage(status, {
        [DRAFT_NOT_FOUND]: 'Please edit and save something to Publish the page',
        default: 'Publish Page failed'
      })
      generateToast(status === DRAFT_NOT_FOUND ? 'warning' : 'error', message)
    }
  }

  const publish = () => {
    setPublishing(true)
    dispatch(
      publishPage(pageId, status => {
        setPublishing(false)
        showToast(status)
      })
    )
  }

  return { publish, publishing }
}
