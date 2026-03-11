import { useEffect, useRef, useState, useCallback } from 'react'
import { useSelector } from 'react-redux'
import { useAppDispatch } from '../../../redux/store'
import {
  fetchUnreadCount,
  fetchNotifications,
  markNotificationRead,
  markAllNotificationsRead,
} from '../../../redux/features/notification'
import type { RootState } from '../../../redux/store'
import type { NotificationTypeValue } from '../../../redux/features/notification'
import {
  Dropdown,
  DropdownMenu,
  DropdownToggle,
  Form,
  Image,
  ListGroup,
  Modal,
} from 'react-bootstrap'
import { type MenuItem, MENUITEMS } from '../sidebar/nav'
import { getState, setState } from '../services/switcherServices'
import { Link, useNavigate } from 'react-router-dom'
import logo1 from '../../../assets/images/brand-logos/desktop-logo.png'
import logo2 from '../../../assets/images/brand-logos/toggle-dark.png'
import logo3 from '../../../assets/images/brand-logos/desktop-dark.png'
import logo4 from '../../../assets/images/brand-logos/toggle-logo.png'
import face12 from '../../../assets/images/faces/12.jpg'
import png11 from '../../../assets/images/ecommerce/png/11.png'
import png13 from '../../../assets/images/ecommerce/png/13.png'
import png15 from '../../../assets/images/ecommerce/png/15.png'
import png16 from '../../../assets/images/ecommerce/png/6.png'
import png19 from '../../../assets/images/ecommerce/png/19.png'
import us_flag from '../../../assets/images/flags/us_flag.jpg'
import french_flag from '../../../assets/images/flags/french_flag.jpg'
import italy_flag from '../../../assets/images/flags/italy_flag.jpg'
import russia_flag from '../../../assets/images/flags/russia_flag.jpg'
import spain_flag from '../../../assets/images/flags/spain_flag.jpg'
import uae_flag from '../../../assets/images/flags/uae_flag.jpg'
import germany_flag from '../../../assets/images/flags/germany_flag.jpg'
import china_flag from '../../../assets/images/flags/china_flag.jpg'
import SpkButton from '../../@spk-reusable-components/general-reusable/reusable-uielements/spk-buttons'
import Switcher from '../switcher/switcher'
import { useAuth } from '../../../services/auth'
const NOTIFICATION_ICON: Record<NotificationTypeValue, string> = {
  INVOICE_OVERDUE: '⚠️',
  INVOICE_PAYMENT_RECEIVED: '💰',
  INVOICE_CREATED: '📄',
  QUOTE_EXPIRING_SOON: '⏰',
  QUOTE_ACCEPTED: '✅',
  QUOTE_STATUS_CHANGED: '🔄',
}

const Header = () => {
  const [variable, _setVariable] = useState(getState())
  const { user, logout } = useAuth()
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const allNotifications = useSelector((state: RootState) => state.notifications.items)
  const unreadCount = useSelector((state: RootState) => state.notifications.unreadCount)
  const notifications = allNotifications.filter(n => !n.isRead)
  const notifLoading = useSelector((state: RootState) => state.notifications.loading)

  // Poll unread count every 60 seconds
  useEffect(() => {
    void dispatch(fetchUnreadCount())
    const interval = setInterval(() => void dispatch(fetchUnreadCount()), 60_000)
    return () => clearInterval(interval)
  }, [dispatch])

  const handleOpenNotifications = useCallback(() => {
    void dispatch(fetchNotifications({}))
  }, [dispatch])

  const handleNotificationClick = useCallback(
    (id: number, isRead: boolean, entityType: string | null, entityId: number | null) => {
      if (!isRead) void dispatch(markNotificationRead(id))
      if (entityType === 'INVOICE' && entityId) navigate(`/factures/${entityId}`)
      else if (entityType === 'QUOTE' && entityId) navigate(`/devis/${entityId}`)
    },
    [dispatch, navigate],
  )

  const handleMarkAllRead = useCallback(() => {
    void dispatch(markAllNotificationsRead())
  }, [dispatch])

  const handleLogout = async () => {
    try {
      await logout()
    } catch (error) {
      console.error('Logout failed:', error)
    }
  }

  function menuClose() {
    const theme = getState()

    if (window.innerWidth <= 992) {
      const newState = {
        toggled: 'close',
      }
      setState(newState)
    }

    if (window.innerWidth >= 992) {
      const local_varaiable = theme
      const newToggledValue = local_varaiable.toggled ? local_varaiable.toggled : ''

      setState({ toggled: newToggledValue })
    }
  }

  // Sidebar Toggle Function

  const overlayRef = useRef<HTMLDivElement | null>(null)
  const Query = (selector: string) => document.querySelector(selector)

  const toggleSidebar = () => {
    const theme = getState()
    const sidemenuType = theme.dataNavLayout
    if (window.innerWidth >= 992) {
      if (sidemenuType === 'vertical') {
        const verticalStyle = theme.dataVerticalStyle
        const navStyle = theme.dataNavStyle
        switch (verticalStyle) {
          case 'closed':
            setState({
              dataNavStyle: '',
              toggled: theme.toggled === 'close-menu-close' ? '' : 'close-menu-close',
            })
            break
          case 'overlay':
            setState({
              dataNavStyle: '',
              toggled: theme.toggled === 'icon-overlay-close' ? '' : 'icon-overlay-close',
              iconOverlay: '',
            })

            if (theme.toggled !== 'icon-overlay-close' && window.innerWidth >= 992) {
              setState({
                toggled: 'icon-overlay-close',
                iconOverlay: '',
              })
            }
            break
          case 'icontext':
            setState({
              dataNavStyle: '',
              toggled: theme.toggled === 'icon-text-close' ? '' : 'icon-text-close',
            })
            break
          case 'doublemenu':
            setState({ dataNavStyle: '' })
            if (theme.toggled === 'double-menu-open') {
              setState({ toggled: 'double-menu-close' })
            } else {
              const sidemenu = Query('.side-menu__item.active')
              if (sidemenu) {
                setState({ toggled: 'double-menu-open' })
                if (sidemenu.nextElementSibling) {
                  sidemenu.nextElementSibling.classList.add('double-menu-active')
                } else {
                  setState({ toggled: 'double-menu-close' })
                }
              }
            }
            break
          case 'detached':
            setState({
              toggled: theme.toggled === 'detached-close' ? '' : 'detached-close',
              iconOverlay: '',
            })
            break
          default:
            setState({ toggled: '' })
            break
        }

        // Handle navStyle changes
        switch (navStyle) {
          case 'menu-click':
            setState({
              toggled: theme.toggled === 'menu-click-closed' ? '' : 'menu-click-closed',
            })
            break
          case 'menu-hover':
            setState({
              toggled: theme.toggled === 'menu-hover-closed' ? '' : 'menu-hover-closed',
            })
            break
          case 'icon-click':
            setState({
              toggled: theme.toggled === 'icon-click-closed' ? '' : 'icon-click-closed',
            })
            break
          case 'icon-hover':
            setState({
              toggled: theme.toggled === 'icon-hover-closed' ? '' : 'icon-hover-closed',
            })
            break
        }
      }
    } else {
      if (theme.toggled === 'close') {
        setState({ toggled: 'open' })

        setTimeout(() => {
          if (theme.toggled === 'open') {
            const overlay = overlayRef.current
            if (overlay) {
              overlay.classList.add('active')
              overlay.addEventListener('click', () => {
                const overlay = overlayRef.current
                if (overlay) {
                  overlay.classList.remove('active')
                  menuClose()
                }
              })
            }
          }
          window.addEventListener('resize', () => {
            if (window.innerWidth >= 992) {
              const overlay = Query('#responsive-overlay')
              if (overlay) {
                overlay.classList.remove('active')
              }
            }
          })
        }, 100)
      } else {
        setState({ toggled: 'close' })
      }
    }
  }

  const [show, setShow] = useState(false)
  const handleClose = () => {
    setShow(false)
  }
  const handleShow = () => {
    setShow(true)
  }

  const [isFullscreen, setIsFullscreen] = useState(false)

  const toggleFullscreen = async () => {
    if (!isFullscreen) {
      await document.documentElement.requestFullscreen()
    } else {
      await document.exitFullscreen()
    }
  }
  useEffect(() => {
    const fullscreenChangeHandler = () => {
      setIsFullscreen(!!document.fullscreenElement)
    }
    document.addEventListener('fullscreenchange', fullscreenChangeHandler)
    return () => {
      document.removeEventListener('fullscreenchange', fullscreenChangeHandler)
    }
  }, [])

  const toggleTheme = () => {
    const currentTheme = getState()
    const newState = {
      dataThemeMode: currentTheme.dataThemeMode === 'dark' ? 'light' : 'dark',
      dataHeaderStyles: currentTheme.dataThemeMode === 'transparent' ? 'light' : 'transparent',
      dataMenuStyles: currentTheme.dataThemeMode === 'transparent' ? 'light' : 'transparent',
    }
    setState(newState)
    if (newState.dataThemeMode != 'dark') {
      const newState = {
        bodyBg: '',
        lightRgb: '',
        bodyBg2: '',
        inputBorder: '',
        formControlBg: '',
        gray: '',
      }
      setState(newState)
      localStorage.setItem('vyzorlightTheme', 'light')
      localStorage.removeItem('vyzordarkTheme')
      localStorage.removeItem('vyzormenu')
      localStorage.removeItem('vyzorheader')
      localStorage.removeItem('bodyBg')
      localStorage.removeItem('bodyBg2')
      localStorage.removeItem('bgImg')
    } else {
      localStorage.setItem('vyzordarkTheme', 'dark')
      localStorage.removeItem('vyzorlightTheme')
      localStorage.removeItem('vyzormenu')
      localStorage.removeItem('vyzorheader')
      localStorage.removeItem('bodyBg')
      localStorage.removeItem('bodyBg2')
      localStorage.removeItem('inputBorder')
      localStorage.removeItem('lightRgb')
      localStorage.removeItem('formControlBg')
      localStorage.removeItem('gray')
    }
  }

  interface Notification {
    id: number
    image: string
    name: string
    description: string
    oldprice: string
    newprice: string
    off: string
  }

  const notificationNotes: Notification[] = [
    {
      id: 1,
      image: png13,
      name: 'Urban Chic Satchel',
      description: 'Sleek, stylish, and perfect for daily use',
      oldprice: '$120',
      newprice: '$90',
      off: '25%',
    },
    {
      id: 2,
      image: png15,
      name: 'TrailBlaze Runners',
      description: 'Lightweight and built for comfort',
      oldprice: '$80',
      newprice: '$60',
      off: '25%',
    },
    {
      id: 3,
      image: png19,
      name: 'VisionTech SLR',
      description: 'High-quality shots with every click',
      oldprice: '$500',
      newprice: '$375',
      off: '25%',
    },
    {
      id: 4,
      image: png16,
      name: 'FlexiSeat Office Chair',
      description: 'Comfortable support for long hours',
      oldprice: '$200',
      newprice: '$150',
      off: '25%',
    },
    {
      id: 5,
      image: png11,
      name: 'DecoDial Classic',
      description: 'A bold, colorful timepiece for any room',
      oldprice: '$50',
      newprice: '$35',
      off: '30%',
    },
  ]

  // notificationNotes kept for future notifications feature
  const [_note, _setNote] = useState(notificationNotes)

  const searchRef = useRef<HTMLInputElement | null>(null)
  const containerRef = useRef<HTMLDivElement | null>(null)

  const handleClick = (event: MouseEvent) => {
    const searchInput = searchRef.current
    const container = containerRef.current

    if (
      searchInput &&
      container &&
      !searchInput.contains(event.target as Node) &&
      !container.contains(event.target as Node)
    ) {
      container.classList.remove('searchdrop')
    } else if (
      searchInput &&
      container &&
      (searchInput === event.target || searchInput.contains(event.target as Node))
    ) {
      container.classList.add('searchdrop')
    }
  }

  useEffect(() => {
    document.body.addEventListener('click', handleClick)

    return () => {
      document.body.removeEventListener('click', handleClick)
    }
  }, [])

  const searchResultRef = useRef<HTMLDivElement | null>(null)
  const [showa, setShowa] = useState(false)
  const [InputValue, setInputValue] = useState('')
  const [show2, setShow2] = useState(false)
  const [searchcolor, setsearchcolor] = useState('text-dark')
  const [searchval, setsearchval] = useState('Type something')
  const [NavData, setNavData] = useState<MenuItem[]>([])

  useEffect(() => {
    const clickHandler = (event: MouseEvent) => {
      const target = event.target
      if (!searchResultRef.current) return

      if (!(target instanceof Node) || !searchResultRef.current.contains(target)) {
        searchResultRef.current.classList.add('d-none')
      }
    }

    document.addEventListener('click', clickHandler)

    return () => {
      document.removeEventListener('click', clickHandler)
    }
  }, [])

  const myfunction = (inputvalue: string) => {
    if (searchResultRef.current) {
      searchResultRef.current.classList.remove('d-none')
    }

    const i: MenuItem[] = []
    const allElement2: MenuItem[] = []
    MENUITEMS.forEach((mainLevel: MenuItem) => {
      if (mainLevel.children) {
        setShowa(true)
        mainLevel.children.forEach((subLevel: MenuItem) => {
          i.push(subLevel)
          if (subLevel.children) {
            subLevel.children.forEach((subLevel1: MenuItem) => {
              i.push(subLevel1)
              if (subLevel1.children) {
                subLevel1.children.forEach((subLevel2: MenuItem) => {
                  i.push(subLevel2)
                })
              }
            })
          }
        })
      }
    })
    for (const allElement of i) {
      if (allElement.title?.toLowerCase().includes(inputvalue.toLowerCase())) {
        if (allElement.title?.toLowerCase().startsWith(inputvalue.toLowerCase())) {
          setShow2(true)
          if (
            allElement.path &&
            !allElement2.some((el: MenuItem) => el.title === allElement.title)
          ) {
            allElement2.push(allElement)
          }
        }
      }
    }

    if (!allElement2.length || inputvalue === '') {
      if (inputvalue === '') {
        setShow2(false)
        setsearchval('Type something')
        setsearchcolor('text-dark')
      }
      if (!allElement2.length) {
        setShow2(false)
        setsearchcolor('text-danger')
        setsearchval('There is no component with this name')
      }
    }
    setNavData(allElement2)
  }

  const [show1, setShow1] = useState(false)
  const handleClose1 = () => {
    setShow1(false)
  }
  const handleShow1 = () => {
    setShow1(true)
  }

  interface Language {
    name: string
    flag: string
  }
  const Languages: Language[] = [
    { name: 'English', flag: us_flag },
    { name: 'Spanish', flag: spain_flag },
    { name: 'français', flag: french_flag },
    { name: 'عربي', flag: uae_flag },
    { name: 'Deutsch', flag: germany_flag },
    { name: '中国人', flag: china_flag },
    { name: 'Italiano', flag: italy_flag },
    { name: 'Русский', flag: russia_flag },
  ]

  useEffect(() => {
    const navbar = document?.querySelector('.app-header')
    const navbar1 = document?.querySelector('.app-sidebar')
    const sticky = navbar?.clientHeight ?? 0

    function stickyFn() {
      if (window.pageYOffset >= sticky) {
        navbar?.classList.add('sticky-pin')
        navbar1?.classList.add('sticky-pin')
      } else {
        navbar?.classList.remove('sticky-pin')
        navbar1?.classList.remove('sticky-pin')
      }
    }

    window.addEventListener('scroll', stickyFn)
    window.addEventListener('DOMContentLoaded', stickyFn)

    return () => {
      window.removeEventListener('scroll', stickyFn)
      window.removeEventListener('DOMContentLoaded', stickyFn)
    }
  }, [])

  return (
    <div>
      <header className="app-header sticky" id="header">
        {}

        <div className="main-header-container container-fluid">
          {variable.toggled === 'open' && <div ref={overlayRef} id="responsive-overlay"></div>}

          {}

          <div className="header-content-left">
            {}

            <div className="header-element">
              <div className="horizontal-logo">
                <Link to={`${import.meta.env.BASE_URL}dashboard/`} className="header-logo">
                  <Image src={logo1} alt="logo" className="desktop-logo" />
                  <Image src={logo2} alt="logo" className="toggle-dark" />
                  <Image src={logo3} alt="logo" className="desktop-dark" />
                  <Image src={logo4} alt="logo" className="toggle-logo" />{' '}
                </Link>
              </div>
            </div>

            {}

            {}

            <div className="header-element mx-lg-0 mx-2">
              <Link
                aria-label="Hide Sidebar"
                onClick={toggleSidebar}
                className="sidemenu-toggle header-link animated-arrow hor-toggle horizontal-navtoggle"
                data-bs-toggle="sidebar"
                to="#!"
              >
                <span></span>
              </Link>
            </div>

            {}

            <div
              ref={containerRef}
              className="header-element header-search d-md-block d-none my-auto auto-complete-search"
            >
              {}

              <div className="autoComplete_wrapper">
                <input
                  type="text"
                  className="header-search-bar form-control"
                  ref={searchRef}
                  defaultValue={InputValue}
                  onChange={ele => {
                    myfunction(ele.target.value)
                    setInputValue(ele.target.value)
                  }}
                  id="header-search"
                  placeholder="Search"
                  spellCheck={false}
                  autoComplete="off"
                  autoCapitalize="off"
                />
              </div>
              <Link to="#!;" className="header-search-icon border-0">
                <i className="bi bi-search fs-12"></i>
              </Link>
              {showa ? (
                <div
                  className="card custom-card search-result position-absolute z-index-9 search-fix  border"
                  ref={searchResultRef}
                >
                  <div className="card-header p-2">
                    <div className="card-title mb-0 text-break">Search result of {InputValue}</div>
                  </div>
                  <div className="card-body overflow-auto p-2">
                    <ListGroup className="m-2 header-searchdropdown">
                      {show2 ? (
                        NavData.map(e => (
                          <ListGroup.Item key={Math.random()} className="">
                            <Link
                              to={`${e.path}/`}
                              className="search-result-item"
                              onClick={() => {
                                setShowa(false)
                                setInputValue('')
                              }}
                            >
                              {e.title}
                            </Link>
                          </ListGroup.Item>
                        ))
                      ) : (
                        <b className={`${searchcolor} `}>{searchval}</b>
                      )}
                    </ListGroup>
                  </div>
                </div>
              ) : (
                ''
              )}

              {/* <!-- End::header-link --> */}
            </div>
          </div>

          {/* <!-- End::header-content-left --> */}

          {/* <!-- Start::header-content-right --> */}

          <ul className="header-content-right">
            {/* <!-- Start::header-element --> */}

            <li className="header-element d-md-none d-block">
              <Link
                to="#!"
                className="header-link"
                onClick={handleShow1}
                data-bs-toggle="modal"
                data-bs-target="#header-responsive-search"
              >
                {/* <!-- Start::header-link-icon --> */}

                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="header-link-icon"
                  viewBox="0 0 256 256"
                >
                  <rect width="256" height="256" fill="none" />
                  <circle cx="112" cy="112" r="80" opacity="0.2" />
                  <circle
                    cx="112"
                    cy="112"
                    r="80"
                    fill="none"
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="16"
                  />
                  <line
                    x1="168.57"
                    y1="168.57"
                    x2="224"
                    y2="224"
                    fill="none"
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="16"
                  />
                </svg>

                {/* <!-- End::header-link-icon --> */}
              </Link>
            </li>

            {/* <!-- End::header-element --> */}

            {/* <!-- Start::header-element --> */}

            <Dropdown className="header-element country-selector d-sm-block d-none">
              {/* <!-- Start::header-link|dropdown-toggle --> */}

              <DropdownToggle
                as="a"
                variant=""
                className="header-link dropdown-toggle"
                data-bs-auto-close="outside"
                data-bs-toggle="dropdown"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="header-link-icon"
                  viewBox="0 0 256 256"
                >
                  <rect width="256" height="256" fill="none"></rect>
                  <path
                    d="M215,168.71a96.42,96.42,0,0,1-30.54,37l-9.36-9.37a8,8,0,0,0-3.63-2.09L150,188.59a8,8,0,0,1-5.88-8.9l2.38-16.2a8,8,0,0,1,4.85-6.22l30.45-12.66a8,8,0,0,1,8.47,1.49Z"
                    opacity="0.2"
                  ></path>
                  <path
                    d="M184,74a8,8,0,0,1-1.94,5.22L159.89,105a8,8,0,0,1-5,2.71l-31.46,4.26a8.06,8.06,0,0,1-5.77-1.45l-19.81-13a8,8,0,0,0-11.34,2l-20.94,31.3a8.06,8.06,0,0,0-1.35,4.41L64,171.49a8,8,0,0,1-3.61,6.64l-9.92,6.52A96,96,0,0,1,184,50Z"
                    opacity="0.2"
                  ></path>
                  <circle
                    cx="128"
                    cy="128"
                    r="96"
                    fill="none"
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="16"
                  ></circle>
                  <path
                    d="M184.42,205.68l-9.36-9.37a8,8,0,0,0-3.63-2.09L150,188.59a8,8,0,0,1-5.88-8.9l2.38-16.2a8,8,0,0,1,4.85-6.22l30.45-12.66a8,8,0,0,1,8.47,1.49L215,168.71"
                    fill="none"
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="16"
                  ></path>
                  <path
                    d="M50.49,184.65l9.92-6.52A8,8,0,0,0,64,171.49l.21-36.23a8.06,8.06,0,0,1,1.35-4.41l20.94-31.3a8,8,0,0,1,11.34-2l19.81,13a8.06,8.06,0,0,0,5.77,1.45l31.46-4.26a8,8,0,0,0,5-2.71L182.06,79.2A8,8,0,0,0,184,74V50"
                    fill="none"
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="16"
                  ></path>
                </svg>
              </DropdownToggle>

              {/* <!-- End::header-link|dropdown-toggle --> */}

              <DropdownMenu
                className="main-header-dropdown dropdown-menu"
                data-popper-placement="none"
                align="end"
              >
                {Languages.map((lang, index) => (
                  <li key={index}>
                    <Link
                      className="dropdown-item d-flex align-items-center justify-content-between"
                      to="#!"
                    >
                      <div className="d-flex align-items-center">
                        <span className="avatar avatar-rounded avatar-xs lh-1 me-2">
                          <Image src={lang.flag} alt={lang.name} />
                        </span>
                        {lang.name}
                      </div>
                    </Link>
                  </li>
                ))}
              </DropdownMenu>
            </Dropdown>

            {/* <!-- End::header-element --> */}

            {/* <!-- Start::header-element --> */}

            <li className="header-element header-theme-mode">
              {/* <!-- Start::header-link|layout-setting --> */}

              <Link to="#!" className="header-link layout-setting" onClick={toggleTheme}>
                <span className="light-layout">
                  {/* <!-- Start::header-link-icon --> */}

                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="header-link-icon"
                    viewBox="0 0 256 256"
                  >
                    <rect width="256" height="256" fill="none" />
                    <path
                      d="M108.11,28.11A96.09,96.09,0,0,0,227.89,147.89,96,96,0,1,1,108.11,28.11Z"
                      opacity="0.2"
                    />
                    <path
                      d="M108.11,28.11A96.09,96.09,0,0,0,227.89,147.89,96,96,0,1,1,108.11,28.11Z"
                      fill="none"
                      stroke="currentColor"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="16"
                    />
                  </svg>

                  {/* <!-- End::header-link-icon --> */}
                </span>
                <span className="dark-layout">
                  {/* <!-- Start::header-link-icon --> */}

                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="header-link-icon"
                    viewBox="0 0 256 256"
                  >
                    <rect width="256" height="256" fill="none" />
                    <circle cx="128" cy="128" r="56" opacity="0.2" />
                    <line
                      x1="128"
                      y1="40"
                      x2="128"
                      y2="32"
                      fill="none"
                      stroke="currentColor"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="16"
                    />
                    <circle
                      cx="128"
                      cy="128"
                      r="56"
                      fill="none"
                      stroke="currentColor"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="16"
                    />
                    <line
                      x1="64"
                      y1="64"
                      x2="56"
                      y2="56"
                      fill="none"
                      stroke="currentColor"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="16"
                    />
                    <line
                      x1="64"
                      y1="192"
                      x2="56"
                      y2="200"
                      fill="none"
                      stroke="currentColor"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="16"
                    />
                    <line
                      x1="192"
                      y1="64"
                      x2="200"
                      y2="56"
                      fill="none"
                      stroke="currentColor"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="16"
                    />
                    <line
                      x1="192"
                      y1="192"
                      x2="200"
                      y2="200"
                      fill="none"
                      stroke="currentColor"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="16"
                    />
                    <line
                      x1="40"
                      y1="128"
                      x2="32"
                      y2="128"
                      fill="none"
                      stroke="currentColor"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="16"
                    />
                    <line
                      x1="128"
                      y1="216"
                      x2="128"
                      y2="224"
                      fill="none"
                      stroke="currentColor"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="16"
                    />
                    <line
                      x1="216"
                      y1="128"
                      x2="224"
                      y2="128"
                      fill="none"
                      stroke="currentColor"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="16"
                    />
                  </svg>

                  {/* <!-- End::header-link-icon --> */}
                </span>
              </Link>

              {/* <!-- End::header-link|layout-setting --> */}
            </li>

            {/* <!-- End::header-element --> */}

            {/* ── Notifications ── */}
            <Dropdown className="header-element" onToggle={open => { if (open) handleOpenNotifications() }}>
              <DropdownToggle as="a" variant="" className="header-link dropdown-toggle" style={{ cursor: 'pointer', position: 'relative' }}>
                <svg xmlns="http://www.w3.org/2000/svg" className={`header-link-icon${unreadCount > 0 ? ' animate-bell' : ''}`} viewBox="0 0 256 256">
                  <path d="M221.8,175.94C216.25,166.38,208,139.33,208,104a80,80,0,1,0-160,0c0,35.34-8.26,62.38-13.81,71.94A16,16,0,0,0,48,200H88.81a40,40,0,0,0,78.38,0H208a16,16,0,0,0,13.8-24.06ZM128,216a24,24,0,0,1-22.63-16h45.26A24,24,0,0,1,128,216Z" fill="currentColor" />
                </svg>
                {unreadCount > 0 && (
                  <span className="badge bg-danger rounded-pill header-icon-badge" style={{ fontSize: 9, minWidth: 16, padding: '0.15rem 0.3rem' }}>
                    {unreadCount > 99 ? '99+' : unreadCount}
                  </span>
                )}
              </DropdownToggle>
              <DropdownMenu align="end" className="main-header-dropdown" style={{ width: 360, maxHeight: 480, overflowY: 'auto', padding: 0 }}>
                {/* Header */}
                <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--default-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontWeight: 700, fontSize: 15, color: 'var(--default-text-color)' }}>
                    Notifications {unreadCount > 0 && <span className="badge bg-danger rounded-pill" style={{ fontSize: 11 }}>{unreadCount}</span>}
                  </span>
                  {unreadCount > 0 && (
                    <button onClick={handleMarkAllRead} style={{ background: 'none', border: 'none', color: 'var(--primary-color)', cursor: 'pointer', fontSize: 12, padding: 0 }}>
                      Tout marquer lu
                    </button>
                  )}
                </div>
                {/* List */}
                {notifLoading ? (
                  <div style={{ textAlign: 'center', padding: 24, color: 'var(--text-muted)' }}>Chargement…</div>
                ) : notifications.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: 32, color: 'var(--text-muted)' }}>
                    <div style={{ fontSize: 32 }}>🔔</div>
                    <div style={{ fontSize: 13, marginTop: 8 }}>Aucune notification</div>
                  </div>
                ) : (
                  notifications.map(n => (
                    <div
                      key={n.id}
                      onClick={() => handleNotificationClick(n.id, n.isRead, n.entityType, n.entityId)}
                      style={{
                        padding: '12px 16px',
                        borderBottom: '1px solid var(--default-border)',
                        background: n.isRead ? 'var(--custom-white)' : 'var(--primary01)',
                        cursor: n.isRead ? 'default' : 'pointer',
                        display: 'flex',
                        gap: 12,
                        alignItems: 'flex-start',
                      }}
                    >
                      <span style={{ fontSize: 20, lineHeight: 1 }}>{NOTIFICATION_ICON[n.type]}</span>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontWeight: n.isRead ? 400 : 600, fontSize: 13, color: 'var(--default-text-color)', marginBottom: 2 }}>{n.title}</div>
                        <div style={{ fontSize: 12, color: 'var(--text-muted)', lineHeight: 1.4 }}>{n.message}</div>
                        <div style={{ fontSize: 11, color: 'var(--text-muted)', opacity: 0.7, marginTop: 4 }}>
                          {new Date(n.createdAt).toLocaleDateString('fr-MA', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                        </div>
                      </div>
                      {!n.isRead && <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--primary-color)', marginTop: 4, flexShrink: 0 }} />}
                    </div>
                  ))
                )}
              </DropdownMenu>
            </Dropdown>

            {/* <!-- Start::header-element --> */}

            <li className="header-element header-fullscreen">
              {}

              <Link to="#!" className="header-link" onClick={toggleFullscreen}>
                {isFullscreen ? (
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="full-screen-close header-link-icon d-block"
                    viewBox="0 0 256 256"
                  >
                    <rect width="256" height="256" fill="none"></rect>
                    <rect x="32" y="32" width="192" height="192" rx="16" opacity="0.2"></rect>
                    <polyline
                      points="160 48 208 48 208 96"
                      fill="none"
                      stroke="currentColor"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="16"
                    ></polyline>
                    <line
                      x1="144"
                      y1="112"
                      x2="208"
                      y2="48"
                      fill="none"
                      stroke="currentColor"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="16"
                    ></line>
                    <polyline
                      points="96 208 48 208 48 160"
                      fill="none"
                      stroke="currentColor"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="16"
                    ></polyline>
                    <line
                      x1="112"
                      y1="144"
                      x2="48"
                      y2="208"
                      fill="none"
                      stroke="currentColor"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="16"
                    ></line>
                  </svg>
                ) : (
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="full-screen-open header-link-icon"
                    viewBox="0 0 256 256"
                  >
                    <rect width="256" height="256" fill="none"></rect>
                    <rect x="48" y="48" width="160" height="160" opacity="0.2"></rect>
                    <polyline
                      points="168 48 208 48 208 88"
                      fill="none"
                      stroke="currentColor"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="16"
                    ></polyline>
                    <polyline
                      points="88 208 48 208 48 168"
                      fill="none"
                      stroke="currentColor"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="16"
                    ></polyline>
                    <polyline
                      points="208 168 208 208 168 208"
                      fill="none"
                      stroke="currentColor"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="16"
                    ></polyline>
                    <polyline
                      points="48 88 48 48 88 48"
                      fill="none"
                      stroke="currentColor"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="16"
                    ></polyline>
                  </svg>
                )}
              </Link>

              {}
            </li>

            {}

            {}

            <Dropdown className="header-element dropdown">
              {}

              <Dropdown.Toggle
                as="a"
                variant=""
                className="header-link dropdown-toggle"
                id="mainHeaderProfile"
                data-bs-toggle="dropdown"
                data-bs-auto-close="outside"
                aria-expanded="false"
              >
                <div>
                  {user?.picture ? (
                    <Image
                      src={user.picture}
                      alt="Profile"
                      className="header-link-icon rounded-circle"
                      onError={(e) => {
                        ;(e.target as HTMLImageElement).src = face12
                      }}
                    />
                  ) : user?.name ? (
                    <span className="avatar avatar-sm bg-primary-transparent avatar-rounded header-link-icon d-flex align-items-center justify-content-center">
                      <span className="avatar-initials fs-12">
                        {user.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)}
                      </span>
                    </span>
                  ) : (
                    <Image src={face12} alt="img" className="header-link-icon" />
                  )}
                </div>
              </Dropdown.Toggle>

              {}

              <Dropdown.Menu
                className="main-header-dropdown dropdown-menu pt-0 overflow-hidden header-profile-dropdown dropdown-menu-end"
                aria-labelledby="mainHeaderProfile"
              >
                <div className="p-3 bg-primary text-fixed-white">
                  <div className="d-flex align-items-center justify-content-between">
                    <p className="mb-0 fs-16">Profile</p>
                    <Link to="#!" className="text-fixed-white">
                      <i className="ti ti-settings-cog"></i>
                    </Link>
                  </div>
                </div>
                <div className="dropdown-divider"></div>
                <div className="p-3">
                  <div className="d-flex align-items-start gap-2">
                    <div className="lh-1">
                      <span className="avatar avatar-sm avatar-rounded">
                        {user?.picture ? (
                          <Image
                            src={user.picture}
                            alt="Profile"
                            className="rounded-circle"
                            onError={(e) => {
                              ;(e.target as HTMLImageElement).src = face12
                            }}
                          />
                        ) : user?.name ? (
                          <span className="avatar-initials bg-primary-transparent w-100 h-100 d-flex align-items-center justify-content-center">
                            {user.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)}
                          </span>
                        ) : (
                          <Image src={face12} alt="" />
                        )}
                      </span>
                    </div>
                    <div>
                      <span className="d-block fw-semibold lh-1">{user?.name ?? 'User'}</span>
                      <span className="text-muted fs-12">{user?.email ?? ''}</span>
                      {user?.roles && user.roles.length > 0 && (
                        <span className="badge bg-primary-transparent text-primary fs-10 mt-1">
                          {user.roles[0]}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <div className="dropdown-divider"></div>
                <ul className="list-unstyled mb-0">
                  <li>
                    <Link className="dropdown-item d-flex align-items-center" to="/profile">
                      <i className="ti ti-user-circle me-2 fs-18"></i>Mon Profil
                    </Link>
                  </li>
                  <li>
                    <button
                      className="dropdown-item d-flex align-items-center"
                      onClick={handleLogout}
                      type="button"
                    >
                      <i className="ti ti-logout me-2 fs-18"></i>Déconnexion
                    </button>
                  </li>
                </ul>
              </Dropdown.Menu>
            </Dropdown>

            {}

            {}

            <li className="header-element">
              {}

              <Link
                to="#!"
                className="header-link switcher-icon"
                data-bs-toggle="offcanvas"
                data-bs-target="#switcher-canvas"
                onClick={handleShow}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="header-link-icon"
                  viewBox="0 0 256 256"
                >
                  <rect width="256" height="256" fill="none" />
                  <path
                    d="M207.86,123.18l16.78-21a99.14,99.14,0,0,0-10.07-24.29l-26.7-3a81,81,0,0,0-6.81-6.81l-3-26.71a99.43,99.43,0,0,0-24.3-10l-21,16.77a81.59,81.59,0,0,0-9.64,0l-21-16.78A99.14,99.14,0,0,0,77.91,41.43l-3,26.7a81,81,0,0,0-6.81,6.81l-26.71,3a99.43,99.43,0,0,0-10,24.3l16.77,21a81.59,81.59,0,0,0,0,9.64l-16.78,21a99.14,99.14,0,0,0,10.07,24.29l26.7,3a81,81,0,0,0,6.81,6.81l3,26.71a99.43,99.43,0,0,0,24.3,10l21-16.77a81.59,81.59,0,0,0,9.64,0l21,16.78a99.14,99.14,0,0,0,24.29-10.07l3-26.7a81,81,0,0,0,6.81-6.81l26.71-3a99.43,99.43,0,0,0,10-24.3l-16.77-21A81.59,81.59,0,0,0,207.86,123.18ZM128,168a40,40,0,1,1,40-40A40,40,0,0,1,128,168Z"
                    opacity="0.2"
                  />
                  <circle
                    cx="128"
                    cy="128"
                    r="40"
                    fill="none"
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="16"
                  />
                  <path
                    d="M41.43,178.09A99.14,99.14,0,0,1,31.36,153.8l16.78-21a81.59,81.59,0,0,1,0-9.64l-16.77-21a99.43,99.43,0,0,1,10.05-24.3l26.71-3a81,81,0,0,1,6.81-6.81l3-26.7A99.14,99.14,0,0,1,102.2,31.36l21,16.78a81.59,81.59,0,0,1,9.64,0l21-16.77a99.43,99.43,0,0,1,24.3,10.05l3,26.71a81,81,0,0,1,6.81,6.81l26.7,3a99.14,99.14,0,0,1,10.07,24.29l-16.78,21a81.59,81.59,0,0,1,0,9.64l16.77,21a99.43,99.43,0,0,1-10,24.3l-26.71,3a81,81,0,0,1-6.81,6.81l-3,26.7a99.14,99.14,0,0,1-24.29,10.07l-21-16.78a81.59,81.59,0,0,1-9.64,0l-21,16.77a99.43,99.43,0,0,1-24.3-10l-3-26.71a81,81,0,0,1-6.81-6.81Z"
                    fill="none"
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="16"
                  />
                </svg>
              </Link>
              <Switcher show={show} handleClose={handleClose} />

              {}
            </li>

            {}
          </ul>

          {}
        </div>

        {}
      </header>
      <Modal
        show={show1}
        onHide={handleClose1}
        className="fade"
        id="header-responsive-search"
        tabIndex={-1}
        aria-labelledby="header-responsive-search"
      >
        {}
        <Modal.Body>
          <div className="input-group">
            <Form.Control
              type="text"
              className="border-end-0"
              placeholder="Search Anything ..."
              aria-label="Search Anything ..."
              aria-describedby="button-addon2"
            />
            <SpkButton Buttonvariant="primary" Buttontype="button" Id="button-addon2">
              <i className="bi bi-search"></i>
            </SpkButton>
          </div>
        </Modal.Body>
        {}
      </Modal>
    </div>
  )
}

export default Header
