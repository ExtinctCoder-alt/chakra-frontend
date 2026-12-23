import React from 'react'
import PropTypes from 'prop-types'
import Head from 'next/head'
import '../styles/globals.css'
import '../styles/nprogress.css'
import { Provider } from 'react-redux'
import { useStore } from '../redux/store'
import ToastProvider from '../src/hooks/toastProvider'
import SessionGate from '../src/components/common/SessionGate'
import CssBaseline from '@material-ui/core/CssBaseline'
import {
  StylesProvider,
  createGenerateClassName
} from '@material-ui/core/styles'
import Router from 'next/router'
import NProgress from 'nprogress'
NProgress.configure({ showSpinner: true })

Router.onRouteChangeStart = () => {
  NProgress.start()
}

Router.onRouteChangeComplete = () => {
  NProgress.done()
}

Router.onRouteChangeError = () => {
  NProgress.done()
}

export default function MyApp(props) {
  const { Component, pageProps } = props
  const store = useStore(pageProps.initialReduxState)

  // Changing the key re-renders after hydration, which stops Material-UI styles flickering on reload.

  const [key, setKey] = React.useState(0)

  React.useEffect(() => {
    setKey(1)
  }, [])

  React.useEffect(() => {
    // Remove the server-side injected CSS.
    const jssStyles = document.querySelector('#jss-server-side')
    if (jssStyles) {
      jssStyles.parentElement.removeChild(jssStyles)
    }
  }, [])

  return (
    <StylesProvider key={key}>
      <Provider store={store}>
        <Head>
          <title>Content Management System</title>
          <meta
            name='viewport'
            content='minimum-scale=1, initial-scale=1, width=device-width'
          />
        </Head>
        <CssBaseline />
        <ToastProvider>
          <SessionGate>
            <Component {...pageProps} />
          </SessionGate>
        </ToastProvider>
      </Provider>
    </StylesProvider>
  )
}

MyApp.propTypes = {
  Component: PropTypes.elementType.isRequired,
  pageProps: PropTypes.object.isRequired
}
