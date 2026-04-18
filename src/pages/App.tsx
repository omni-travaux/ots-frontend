import { Fragment } from 'react/jsx-runtime'
import { Outlet } from 'react-router-dom'
import { useEffect, useRef, useState } from 'react'
import { WifiOutlined } from '@ant-design/icons'
import { useOnlineStatus } from '@/hooks/useOnlineStatus'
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
  const isOnline = useOnlineStatus()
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
            {!isOnline && (
              <div
                style={{
                  position: 'fixed',
                  top: 0,
                  left: 0,
                  right: 0,
                  zIndex: 9999,
                  background: '#ff4d4f',
                  color: '#fff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 8,
                  padding: '8px 16px',
                  fontSize: 13,
                  fontWeight: 500,
                }}
              >
                <WifiOutlined style={{ fontSize: 16 }} />
                Pas de connexion internet — certaines fonctionnalités sont indisponibles
              </div>
            )}
            <div
              ref={progressRef}
              className="progress-top-bar"
              style={{ top: isOnline ? 0 : 36 }}
            ></div>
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
