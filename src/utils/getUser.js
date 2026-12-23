import { apiClient } from './apiClient'
import { getOauthAPIUrl, getWhoAmIAPIUrl } from '../../urls'
import { LOGIN_STATE_HEADER } from './loginState'
import { toApiError } from './apiError'

const LOGGED_OUT = [401, 403]

async function getUser (code, state) {
  let log = false
  let user = null
  let error = null
  if (code !== undefined && code !== null) {
    user = await apiClient
      .get(getOauthAPIUrl(code), {
        withCredentials: true,
        headers: state ? { [LOGIN_STATE_HEADER]: state } : {}
      })
      .then(res => {
        return res.data.user
      })
      .catch(() => null)
    if (user !== null) {
      log = true
    }
  } else {
    await apiClient
      .get(getWhoAmIAPIUrl(), { withCredentials: true })
      .then(res => {
        if (res.status === 200) {
          user = res.data
          log = true
        } else {
          log = false
          user = null
        }
      })
      .catch(err => {
        log = false
        user = null
        const apiError = toApiError(err)
        if (!LOGGED_OUT.includes(apiError.status)) error = apiError
      })
  }
  const payload = {
    user: user,
    log: log,
    error: error
  }
  return payload
}

export default getUser
