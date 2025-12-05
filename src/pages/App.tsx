import { Fragment } from 'react/jsx-runtime'
import { Outlet } from 'react-router-dom'
import { useEffect, useRef, useState } from 'react'
import { Initialload } from '../contextapi'
import Backtotop from '../shared/layouts-components/backtotop/backtotop'
import Footer from '../shared/layouts-components/footer/footer'
import Sidebar from '../shared/layouts-components/sidebar/sidebar'
import Header from '../shared/layouts-components/header/header'
import Switcher from '../shared/layouts-components/switcher/switcher'
import { data$, getState } from '../shared/layouts-components/services/switcherServices'
import { useAppDispatch } from '@redux/store.tsx'
import { fetchClients } from '@redux/features/client'
import { fetchProjects } from '@redux/features/project'
import { fetchSettings } from '@redux/features/settings'

function App() {
  const [lateLoad, setlateLoad] = useState(false)
  const progressRef = useRef<HTMLDivElement>(null)
  const [pageloading, setpageloading] = useState(false)
  const dispatch = useAppDispatch()

  useEffect(() => {
    void dispatch(fetchClients({}))
    void dispatch(fetchProjects({}))
    void dispatch(fetchSettings())
  }, [dispatch])

  useEffect(() => {
    setlateLoad(true)
    const handleScroll = () => {
      const scrollTop = document.documentElement.scrollTop || document.body.scrollTop
      const scrollHeight =
        document.documentElement.scrollHeight - document.documentElement.clientHeight
      const scrollPercent = (scrollTop / scrollHeight) * 100

      if (progressRef.current) {
        progressRef.current.style.width = `${scrollPercent.toString()}%`
      }
    }

    window.addEventListener('scroll', handleScroll)
    return () => {
      window.removeEventListener('scroll', handleScroll)
    }
  }, [])

  const [variable, setVariable] = useState(getState())
  useEffect(() => {
    const subscription = data$.subscribe(e => {
      setVariable(e)
    })

    return () => {
      subscription.unsubscribe()
    }
  }, [])

  const containerclass = variable.dataPageStyle === 'flat' ? 'main-body-container' : ''

  return (
    <>
      <Fragment>
        <Initialload value={{ pageloading, setpageloading }}>
          <div style={{ display: lateLoad ? 'block' : 'none' }}>
            <div ref={progressRef} className="progress-top-bar"></div>
            <Switcher />
            <div className="page">
              <Header />
              <Sidebar />
              <div className="main-content app-content">
                <div className={`container-fluid page-container ${containerclass}`}>
                  <Outlet />
                </div>
              </div>
              <Footer />
            </div>
            <Backtotop />
          </div>
        </Initialload>
      </Fragment>
    </>
  )
}

export default App
