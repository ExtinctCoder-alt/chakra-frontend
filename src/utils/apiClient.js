import axios from 'axios'

export const apiClient = axios.create({
  withCredentials: true,
})

apiClient.interceptors.request.use((config) => {
  if (typeof document !== 'undefined') {
    const cookie = document.cookie.split('; ').find((row) => row.startsWith('chakra_csrftoken='))
    if (cookie) {
      config.headers['X-CSRFToken'] = cookie.split('=')[1]
    }
  }
  return config
})

apiClient.interceptors.response.use(undefined, error => {
  if (!axios.isCancel(error)) {
    // The query is left out: the login request carries a one-time code in it.
    const url = error.config?.url?.split('?')[0]
    console.error(`API request failed: ${error.response?.status || 'no response'} ${url}`)
  }
  return Promise.reject(error)
})
