import { CODE_REQUESTED, CHECK_LOGIN, PROMISE, LOGOUT } from '../../types'
const initState = {
  auth: false,
  loggedIn: undefined,
  user: {}
}

export default function LoginReducer (state = initState, action) {
  switch (action.type) {
    case CODE_REQUESTED:
      return {
        ...state,
        auth: true
      }
    case PROMISE:
      return {
        ...state,
        payload: action.payload
      }
    case CHECK_LOGIN:
      // A failed check says nothing about the session, so keep what we knew.
      if (action.payload.error) {
        return { ...state, sessionError: action.payload.error.message }
      }
      return {
        ...state,
        sessionError: null,
        loggedIn: action.payload.log,
        user: action.payload.user
      }
    case LOGOUT:
      return {
        auth: false,
        loggedIn: false,
        user: {}
      }

    default:
      return state
  }
}
