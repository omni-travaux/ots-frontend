import React, { Fragment, useEffect, useRef, useState } from 'react'
import { type MenuItem, MENUITEMS } from './nav'
import Menuloop from './menuloop'
import SimpleBar from 'simplebar-react'
import { data$, getState, setState } from '../services/switcherServices'
import { Link, useLocation } from 'react-router-dom'
import { getErpLogoUrl } from '../../../constants/erpBrand'
import { Image } from 'react-bootstrap'
import SpkTooltips from '../../@spk-reusable-components/general-reusable/reusable-uielements/spk-tooltips'
import { useThemeSwitcher } from '../theme/ThemeSwitcherContext'
import { useAuth } from '../../../services/auth'

const erpLogoUrl = getErpLogoUrl()

const Sidebar = () => {
  const { openThemeSwitcher } = useThemeSwitcher()
  const { logout } = useAuth()

  const handleDoubleMenuLogout = async (e: React.MouseEvent) => {
    e.preventDefault()
    try {
      await logout()
    } catch (error) {
      console.error('Logout failed:', error)
    }
  }
  const [variable, setVariable] = useState(getState())
  const local_varaiable = variable

  useEffect(() => {
    const subscription = data$.subscribe(e => {
      setVariable(e)
    })
    return () => {
      subscription.unsubscribe()
    }
  }, [])

  const [menuitems, setMenuitems] = useState(MENUITEMS)

  function closeMenuFn() {
    const closeMenuRecursively = (items: MenuItem[] | undefined) => {
      items?.forEach((item: MenuItem) => {
        item.active = false
        closeMenuRecursively(item.children)
      })
    }
    closeMenuRecursively(MENUITEMS)
    setMenuitems((arr: MenuItem[]) => [...arr])
  }

  const [_isSticky, setIsSticky] = useState(false)

  const handleScroll = () => {
    if (window.scrollY > 30) {
      setIsSticky(true)
    } else {
      setIsSticky(false)
    }
  }

  const slidesArrow = (selector: string) => document.querySelector(selector)

  const SelectorAll = (selector: string) => document.querySelectorAll(selector)

  useEffect(() => {
    const resizeEventListeners = [
      { event: 'resize', handler: menuResizeFn },
      { event: 'resize', handler: checkHoriMenu },
    ]
    resizeEventListeners.forEach(({ event, handler }) => {
      window.addEventListener(event, handler)
    })
    const mainContent = slidesArrow('.main-content')
    if (window.innerWidth <= 992) {
      if (mainContent) {
        const newState = {
          toggled: 'close',
        }
        setState(newState)
      } else if (document.documentElement.getAttribute('data-nav-layout') == 'horizontal') {
        closeMenuFn()
      }
    }
    if (mainContent) {
      mainContent.addEventListener('click', menuClose)
    }
    window.addEventListener('scroll', handleScroll)
    return () => {
      resizeEventListeners.forEach(({ event, handler }) => {
        window.removeEventListener(event, handler)
      })
      if (mainContent) {
        mainContent.removeEventListener('click', menuClose)
      }
      window.removeEventListener('scroll', handleScroll)
    }
  }, [])

  const Baselocation = useLocation()

  function Onhover() {
    const theme = getState()
    if (
      (theme.toggled == 'icon-overlay-close' || theme.toggled == 'detached-close') &&
      theme.iconOverlay != 'open'
    ) {
      const newState = {
        iconOverlay: 'open',
      }
      setState(newState)
      console.log(newState)
    }
  }

  function Outhover() {
    const theme = getState()
    if (
      (theme.toggled == 'icon-overlay-close' || theme.toggled == 'detached-close') &&
      theme.iconOverlay == 'open'
    ) {
      const newState = {
        iconOverlay: '',
      }
      setState(newState)
    }
  }

  const overlayRef = useRef<HTMLDivElement>(null)

  function menuClose() {
    const theme = getState()

    if (window.innerWidth <= 992) {
      const newState = {
        toggled: 'close',
      }
      setState(newState)
    }
    if (overlayRef.current) {
      overlayRef.current?.classList.remove('active')
    }
    if (
      theme.dataNavLayout === 'horizontal' ||
      theme.dataNavStyle === 'menu-click' ||
      theme.dataNavStyle === 'icon-click'
    ) {
      closeMenuFn()
    }
  }

  const WindowPreSize = typeof window !== 'undefined' ? [window.innerWidth] : []

  function menuResizeFn() {
    WindowPreSize.push(window.innerWidth)
    if (WindowPreSize.length > 2) {
      WindowPreSize.shift()
    }
    if (WindowPreSize.length > 1) {
      if (
        WindowPreSize[WindowPreSize.length - 1] < 992 &&
        WindowPreSize[WindowPreSize.length - 2] >= 992
      ) {
        const newState = {
          toggled: 'close',
        }
        setState(newState)
      }

      if (
        WindowPreSize[WindowPreSize.length - 1] >= 992 &&
        WindowPreSize[WindowPreSize.length - 2] < 992
      ) {
        const theme = getState()

        if (theme.dataVerticalStyle == 'doublemenu') {
          const doublemenuactive = slidesArrow('.double-menu-active')

          if (doublemenuactive) {
            const newState = {
              toggled: 'double-menu-open',
            }
            setState(newState)
          } else {
            const newState = {
              toggled: 'double-menu-close',
            }
            setState(newState)
          }
        } else {
          setState({ toggled: '' })
        }
      }
    }
  }

  const menuNavRef = useRef<HTMLDivElement>(null)
  const mainContainerRef = useRef<HTMLDivElement>(null)

  function checkHoriMenu() {
    const menuNav = menuNavRef?.current
    const mainContainer1 = mainContainerRef?.current

    if (menuNav && mainContainer1) {
      const computedStyle = window.getComputedStyle(menuNav)
      const marginLeftValue = Math.ceil(Number(computedStyle.marginLeft.split('px')[0]))
      const marginRightValue = Math.ceil(Number(computedStyle.marginRight.split('px')[0]))
      const check = menuNav.scrollWidth - mainContainer1.offsetWidth

      if (!(menuNav.scrollWidth > mainContainer1.offsetWidth)) {
        menuNav.style.marginLeft = '0px'
        menuNav.style.marginRight = '0px'
        menuNav.style.marginInlineStart = '0px'
      }

      const isRtl = document.documentElement.getAttribute('dir') === 'rtl'

      if (!isRtl) {
        if (menuNav.scrollWidth > mainContainer1.offsetWidth) {
          if (Math.abs(check) < Math.abs(marginLeftValue)) {
            menuNav.style.marginLeft = -check + 'px'
          }
        }
      } else {
        if (menuNav.scrollWidth > mainContainer1.offsetWidth) {
          if (Math.abs(check) < Math.abs(marginRightValue)) {
            menuNav.style.marginRight = -check + 'px'
          }
        }
      }
    }
  }

  function switcherArrowFn() {
    function slideClick() {
      const slide = SelectorAll('.slide')
      const slideMenu = SelectorAll('.slide-menu') as NodeListOf<HTMLElement>

      slide?.forEach(element => {
        if (element?.classList.contains('is-expanded')) {
          element?.classList.remove('is-expanded')
        }
      })

      slideMenu.forEach(element => {
        if (element.classList.contains('open')) {
          element.classList.remove('open')
          element.style.display = 'none'
        }
      })
    }

    slideClick()
  }

  function slideRight() {
    const menuNav = slidesArrow('.main-menu') as HTMLElement
    const mainContainer1 = slidesArrow('.main-sidebar') as HTMLElement
    const slideRightButton = slidesArrow('#slide-right') as HTMLElement
    const slideLeftButton = slidesArrow('#slide-left') as HTMLElement
    const element = slidesArrow('.main-menu > .slide.open') as HTMLElement
    const element1 = slidesArrow('.main-menu > .slide.open > ul') as HTMLElement
    if (menuNav && mainContainer1) {
      const marginLeftValue = Math.ceil(
        Number(window.getComputedStyle(menuNav).marginInlineStart.split('px')[0])
      )
      const marginRightValue = Math.ceil(
        Number(window.getComputedStyle(menuNav).marginInlineEnd.split('px')[0])
      )
      const check = menuNav.scrollWidth - mainContainer1?.offsetWidth
      let mainContainer1Width = mainContainer1?.offsetWidth

      if (menuNav.scrollWidth > mainContainer1.offsetWidth) {
        if (!(local_varaiable.dataVerticalStyle === 'rtl')) {
          if (Math.abs(check) > Math.abs(marginLeftValue)) {
            menuNav.style.marginInlineEnd = '0'

            if (!(Math.abs(check) > Math.abs(marginLeftValue) + mainContainer1Width)) {
              mainContainer1Width = Math.abs(check) - Math.abs(marginLeftValue)

              if (slideRightButton) {
                slideRightButton.classList.add('hidden')
              }
            }

            menuNav.style.marginInlineStart =
              Number(menuNav.style.marginInlineStart.split('px')[0]) -
              Math.abs(mainContainer1Width) +
              'px'

            if (slideRightButton) {
              slideRightButton.classList.remove('hidden')
            }
          }
        } else {
          if (Math.abs(check) > Math.abs(marginRightValue)) {
            menuNav.style.marginInlineEnd = '0'

            if (!(Math.abs(check) > Math.abs(marginRightValue) + mainContainer1Width)) {
              mainContainer1Width = Math.abs(check) - Math.abs(marginRightValue)
              if (slideRightButton) {
                slideRightButton.classList.add('hidden')
              }
            }

            menuNav.style.marginInlineStart =
              Number(menuNav.style.marginInlineStart.split('px')[0]) -
              Math.abs(mainContainer1Width) +
              'px'
            if (slideLeftButton) {
              slideLeftButton.classList.remove('hidden')
            }
          }
        }
      }

      if (element) {
        element.classList.remove('active')
      }
      if (element1) {
        element1.style.display = 'none'
      }
    }

    switcherArrowFn()
  }

  function slideLeft() {
    const menuNav: HTMLElement = slidesArrow('.main-menu') as HTMLElement
    const mainContainer1: HTMLElement = slidesArrow('.main-sidebar') as HTMLElement
    const slideRightButton: HTMLElement = slidesArrow('#slide-right') as HTMLElement
    const slideLeftButton: HTMLElement = slidesArrow('#slide-left') as HTMLElement
    const element: HTMLElement = slidesArrow('.main-menu > .slide.open') as HTMLElement
    const element1: HTMLElement = slidesArrow('.main-menu > .slide.open > ul') as HTMLElement
    if (menuNav && mainContainer1) {
      const marginLeftValue = Math.ceil(
        Number(window.getComputedStyle(menuNav).marginInlineStart.split('px')[0])
      )
      const marginRightValue = Math.ceil(
        Number(window.getComputedStyle(menuNav).marginInlineEnd.split('px')[0])
      )
      const check = menuNav.scrollWidth - mainContainer1.offsetWidth
      let mainContainer1Width = mainContainer1.offsetWidth

      if (menuNav.scrollWidth > mainContainer1.offsetWidth) {
        if (!(local_varaiable.dataVerticalStyle === 'rtl')) {
          if (Math.abs(check) <= Math.abs(marginLeftValue)) {
            menuNav.style.marginInlineStart = '0px'
          }
        } else {
          if (Math.abs(check) > Math.abs(marginRightValue)) {
            menuNav.style.marginInlineStart = '0'

            if (!(Math.abs(check) > Math.abs(marginRightValue) + mainContainer1Width)) {
              mainContainer1Width = Math.abs(check) - Math.abs(marginRightValue)

              if (slideRightButton) {
                slideRightButton.classList.add('hidden')
              }
            }

            menuNav.style.marginInlineStart =
              Number(menuNav.style.marginInlineStart.split('px')[0]) -
              Math.abs(mainContainer1Width) +
              'px'

            if (slideLeftButton) {
              slideLeftButton.classList.remove('hidden')
            }
          }
        }
      }

      if (element) {
        element.classList.remove('active')
      }
      if (element1) {
        element1.style.display = 'none'
      }
    }

    switcherArrowFn()
  }

  const level = 0
  let hasParent = false
  let hasParentLevel = 0

  function setSubmenu(event: MouseEvent | null, targetObject: MenuItem, MenuItems = menuitems) {
    const theme = variable
    if (
      (window.screen.availWidth <= 992 || theme.dataNavStyle != 'icon-hover') &&
      (window.screen.availWidth <= 992 || theme.dataNavStyle != 'menu-hover')
    ) {
      if (!event?.ctrlKey) {
        for (const item of MenuItems) {
          if (item === targetObject) {
            item.active = true
            item.selected = true
            setMenuAncestorsActive(item)
          } else if (!item.active && !item.selected) {
            item.active = false
            item.selected = false
          } else {
            removeActiveOtherMenus(item)
          }
          if (item.children && item.children.length > 0) {
            setSubmenu(event, targetObject, item.children)
          }
        }
      }
    }
    setMenuitems((arr: MenuItem[]) => [...arr])
  }

  function getParentObject(obj: MenuItem | MenuItem[], childObject: MenuItem): MenuItem | null {
    const items = Array.isArray(obj) ? obj : [obj]

    for (const item of items) {
      if (!item.children) continue

      if (item.children.includes(childObject)) {
        return item
      }

      const parent = getParentObject(item.children, childObject)
      if (parent) {
        return parent
      }
    }

    return null
  }

  function setMenuAncestorsActive(targetObject: MenuItem) {
    const parent = getParentObject(menuitems, targetObject)
    const theme = getState()
    if (parent) {
      if (hasParentLevel > 2) {
        hasParent = true
      }
      parent.active = true
      parent.selected = true
      hasParentLevel += 1
      setMenuAncestorsActive(parent)
    } else if (!hasParent) {
      if (theme.dataVerticalStyle == 'doublemenu') {
        const newState = {
          toggled: 'double-menu-close',
        }
        setState(newState)
      }
    }
  }

  function removeActiveOtherMenus(item: MenuItem | MenuItem[]) {
    const items: MenuItem[] = Array.isArray(item) ? item : item ? [item] : []

    for (const val of items) {
      val.active = false
      val.selected = false

      if (val.children && val.children.length > 0) {
        removeActiveOtherMenus(val.children)
      }
    }
  }

  function setMenuUsingUrl(currentPath: string) {
    hasParent = false
    hasParentLevel = 1

    const setSubmenuRecursively = (items: undefined | MenuItem[]) => {
      items?.forEach((item: MenuItem) => {
        if (item.path === currentPath) {
          setSubmenu(null, item)
        }
        setSubmenuRecursively(item.children)
      })
    }
    setSubmenuRecursively(MENUITEMS)
  }

  const [previousUrl, setPreviousUrl] = useState('/')

  useEffect(() => {
    const currentPath = Baselocation.pathname.endsWith('/')
      ? Baselocation.pathname.slice(0, -1)
      : Baselocation.pathname

    if (currentPath !== previousUrl) {
      setMenuUsingUrl(currentPath)
      setPreviousUrl(currentPath)
    }
  }, [Baselocation.pathname])

  function toggleSidemenu(
    event: React.MouseEvent<HTMLElement, MouseEvent>,
    targetObject: MenuItem,
    arg?: unknown,
    isChild = false
  ) {
    const MenuItems: MenuItem[] = Array.isArray(arg) ? (arg as MenuItem[]) : menuitems
    const theme = getState()
    const element = event.target

    if (
      (theme.dataNavStyle !== 'icon-hover' && theme.dataNavStyle !== 'menu-hover') ||
      window.innerWidth < 992 ||
      (theme.dataNavLayout !== 'horizontal' &&
        theme.toggled !== 'icon-hover-closed' &&
        theme.toggled !== 'menu-hover-closed')
    ) {
      for (const item of MenuItems) {
        if (item === targetObject) {
          if (theme.dataVerticalStyle === 'doublemenu') {
            if (isChild) {
              item.active = !item.active
            } else {
              item.active = true
            }
          } else {
            item.active = !item.active
          }

          if (item.active) {
            closeOtherMenus(MenuItems, item)
          }

          setAncestorsActive(MenuItems, item)
        } else if (!item.active && theme.dataVerticalStyle !== 'doublemenu') {
          item.active = false
        }

        if (item.children && item.children.length > 0) {
          toggleSidemenu(event, targetObject, item.children, true)
        }
      }

      if (targetObject?.children && targetObject.active) {
        if (theme.dataVerticalStyle == 'doublemenu' && theme.toggled != 'double-menu-open') {
          setState({ ...theme, toggled: 'open' })
        }
      }

      if (
        element &&
        element instanceof Element &&
        theme.dataNavLayout === 'horizontal' &&
        (theme.dataNavStyle === 'menu-click' || theme.dataNavStyle === 'icon-click')
      ) {
        const listItem = element.closest('li')
        if (listItem) {
          const siblingUL = listItem.querySelector('ul')
          let outterUlWidth = 0
          let listItemUL: undefined | null | Element = listItem.closest('ul:not(.main-menu)')
          while (listItemUL) {
            listItemUL = listItemUL.parentElement?.closest('ul:not(.main-menu)')
            if (listItemUL) outterUlWidth += listItemUL.clientWidth
          }

          if (siblingUL) {
            const siblingULRect = listItem.getBoundingClientRect()
            if (theme.dir === 'rtl') {
              targetObject.dirchange =
                siblingULRect.left - siblingULRect.width - outterUlWidth + 150 < 0 &&
                outterUlWidth < window.innerWidth &&
                outterUlWidth + siblingULRect.width * 2 < window.innerWidth
            } else {
              targetObject.dirchange =
                outterUlWidth + siblingULRect.right + siblingULRect.width + 50 >
                  window.innerWidth &&
                siblingULRect.right >= 0 &&
                outterUlWidth + siblingULRect.width * 2 < window.innerWidth
            }
          }
        }
      }
    }

    setMenuitems((arr: MenuItem[]) => [...arr])
  }

  function setAncestorsActive(MenuItems: MenuItem[], targetObject: MenuItem) {
    const theme = variable
    const parent = findParent(MenuItems, targetObject)
    if (parent) {
      parent.active = true
      if (parent.active) {
        const newState = {
          ...theme,
          toggled: 'double-menu-open',
        }
        setState(newState)
      }

      setAncestorsActive(MenuItems, parent)
    }
  }

  function closeOtherMenus(MENUITEMS: MenuItem[], targetObject: MenuItem) {
    for (const item of MENUITEMS) {
      if (item !== targetObject) {
        item.active = false
        if (item.children && item.children.length > 0) {
          closeOtherMenus(item.children, targetObject)
        }
      }
    }
  }

  function findParent(MENUITEMS: MenuItem[], targetObject: MenuItem): MenuItem | null {
    for (const item of MENUITEMS) {
      if (item.children?.includes(targetObject)) {
        return item
      }
      if (item.children && item.children.length > 0) {
        const parent = findParent(item.children, targetObject)
        if (parent) {
          return parent
        }
      }
    }
    return null
  }

  function HoverToggleInnerMenuFn(
    event: React.MouseEvent<HTMLElement, MouseEvent>,
    item: MenuItem
  ) {
    const theme = getState()
    const element = event.target
    if (element && element instanceof Element && theme.dataNavLayout == 'horizontal') {
      if (theme.dataNavStyle == 'menu-hover' || theme.dataNavStyle == 'icon-hover') {
        const listItem = element.closest('li')
        if (listItem) {
          const siblingUL = listItem.querySelector('ul')
          let outterUlWidth = 0
          let listItemUL: undefined | null | Element = listItem.closest('ul:not(.main-menu)')
          while (listItemUL) {
            listItemUL = listItemUL.parentElement?.closest('ul:not(.main-menu)')
            if (listItemUL) {
              outterUlWidth += listItemUL.clientWidth
            }
          }
          if (siblingUL) {
            const siblingULRect = listItem.getBoundingClientRect()
            if (theme.dir == 'rtl') {
              item.dirchange =
                siblingULRect.left - siblingULRect.width - outterUlWidth + 150 < 0 &&
                outterUlWidth < window.innerWidth &&
                outterUlWidth + siblingULRect.width + siblingULRect.width < window.innerWidth
            } else {
              item.dirchange =
                outterUlWidth + siblingULRect.right + siblingULRect.width + 50 >
                  window.innerWidth &&
                siblingULRect.right >= 0 &&
                outterUlWidth + siblingULRect.width + siblingULRect.width < window.innerWidth
            }
          }
        }
      }
    }
  }

  const handleClick = <T extends HTMLElement>(event: React.MouseEvent<T>) => {
    event.preventDefault()
    console.log(event.currentTarget)
  }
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
  return (
    <Fragment>
      <div
        id="responsive-overlay"
        ref={overlayRef}
        onClick={() => {
          menuClose()
        }}
      ></div>
      {}

      <aside
        className="app-sidebar sticky"
        id="sidebar"
        onMouseOver={Onhover}
        onMouseLeave={Outhover}
      >
        {}

        <div className="main-sidebar-header">
          <Link to={`${import.meta.env.BASE_URL}dashboard/`} className="header-logo">
            <Image src={erpLogoUrl} alt="Omni Travaux & Solution" className="desktop-logo" />
            <Image src={erpLogoUrl} alt="" className="toggle-dark" aria-hidden />
            <Image src={erpLogoUrl} alt="" className="desktop-dark" aria-hidden />
            <Image src={erpLogoUrl} alt="" className="toggle-logo" aria-hidden />
          </Link>
        </div>
        {}

        {}

        <SimpleBar className="main-sidebar" id="sidebar-scroll">
          {}
          <nav className="main-menu-container nav nav-pills flex-column sub-open">
            <div className="slide-left" id="slide-left" onClick={slideLeft}>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="#7b8191"
                width="24"
                height="24"
                viewBox="0 0 24 24"
              >
                {' '}
                <path d="M13.293 6.293 7.586 12l5.707 5.707 1.414-1.414L10.414 12l4.293-4.293z"></path>{' '}
              </svg>
            </div>
            <ul className="main-menu">
              {MENUITEMS.map((menuItem: MenuItem, index: number) => (
                <Fragment key={index}>
                  <li
                    className={` ${menuItem.menutitle ? 'slide__category' : ''} ${menuItem.type === 'link' ? 'slide' : ''} ${menuItem.type === 'sub' ? 'slide has-sub' : ''} ${menuItem.active ? 'open' : ''}  ${menuItem?.selected ? 'active' : ''}  `}
                  >
                    {menuItem.menutitle ? (
                      <div
                        className="d-flex align-items-center gap-2 app-sidebar-menutitle"
                        role="group"
                        aria-label={menuItem.menutitle}
                      >
                        {menuItem.icon ? (
                          <span className="app-sidebar-menutitle__icon" aria-hidden>
                            {menuItem.icon}
                          </span>
                        ) : null}
                        <span className="category-name flex-grow-1 min-w-0">
                          {menuItem.menutitle}
                        </span>
                      </div>
                    ) : null}
                    {menuItem.type === 'link' ? (
                      <Link
                        to={menuItem.path!}
                        className={`side-menu__item  ${menuItem.selected ? 'active' : ''}`}
                        title={menuItem.title}
                      >
                        <span
                          className={
                            local_varaiable?.dataVerticalStyle == 'doublemenu' ? '' : 'd-none'
                          }
                        >
                          <SpkTooltips placement="auto" title={menuItem.title}>
                            <div>{menuItem.icon}</div>
                          </SpkTooltips>
                        </span>
                        {local_varaiable.dataVerticalStyle != 'doublemenu' ? menuItem.icon : null}
                        <span className="side-menu__label">
                          {menuItem.title}{' '}
                          {menuItem.badgetxt ? <span>{menuItem.badgetxt}</span> : ''}
                        </span>
                      </Link>
                    ) : null}
                    {menuItem.type === 'empty' ? (
                      <Link to="#!" className="side-menu__item" onClick={handleClick}>
                        {menuItem.icon}
                        <span className="">
                          {menuItem.title}{' '}
                          {menuItem.badgetxt ? <span>{menuItem.badgetxt} </span> : null}
                        </span>
                      </Link>
                    ) : null}
                    {menuItem.children && (
                      <Menuloop
                        MenuItems={menuItem}
                        level={level + 1}
                        handleToMenu={toggleSidemenu}
                        HoverToggleInnerMenuFn={HoverToggleInnerMenuFn}
                      />
                    )}
                  </li>
                </Fragment>
              ))}

              {}
            </ul>

            <ul className="doublemenu_bottom-menu main-menu mb-0 border-top">
              {}
              <li className="slide">
                <Link
                  to="#!;"
                  className="side-menu__item layout-setting-doublemenu"
                  onClick={toggleTheme}
                >
                  <span className="light-layout">
                    {}
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="side-menu__icon"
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
                    {}
                  </span>
                  <span className="dark-layout">
                    {}
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="side-menu__icon"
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
                    {}
                  </span>
                  <span className="side-menu__label">Theme Settings</span>
                </Link>
              </li>
              {}
              {}
              <li className="slide">
                <Link
                  to="#!"
                  className="side-menu__item"
                  onClick={handleDoubleMenuLogout}
                  aria-label="Déconnexion"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="side-menu__icon"
                    viewBox="0 0 256 256"
                    aria-hidden
                  >
                    <rect width="256" height="256" fill="none" />
                    <path
                      d="M48,40H208a16,16,0,0,1,16,16V200a16,16,0,0,1-16,16H48a0,0,0,0,1,0,0V40A0,0,0,0,1,48,40Z"
                      opacity="0.2"
                    />
                    <polyline
                      points="112 40 48 40 48 216 112 216"
                      fill="none"
                      stroke="currentColor"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="16"
                    />
                    <line
                      x1="112"
                      y1="128"
                      x2="224"
                      y2="128"
                      fill="none"
                      stroke="currentColor"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="16"
                    />
                    <polyline
                      points="184 88 224 128 184 168"
                      fill="none"
                      stroke="currentColor"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="16"
                    />
                  </svg>
                  <span className="side-menu__label">Déconnexion</span>
                </Link>
              </li>
              {/* <!-- End::slide --> */}
            </ul>

            <div className="slide-right" id="slide-right" onClick={slideRight}>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="#7b8191"
                width="24"
                height="24"
                viewBox="0 0 24 24"
              >
                <path d="M10.707 17.707 16.414 12l-5.707-5.707-1.414 1.414L13.586 12l-4.293 4.293z"></path>
              </svg>
            </div>
          </nav>

          {}
        </SimpleBar>

        <div
          className="app-sidebar-footer"
          style={{ borderTop: '1px solid var(--default-border)', padding: '12px 16px' }}
        >
          <SpkTooltips placement="right" title="Personnaliser le thème">
            <Link
              to="#!"
              className="side-menu__item"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                padding: '8px 10px',
                borderRadius: 8,
              }}
              onClick={e => {
                e.preventDefault()
                openThemeSwitcher()
              }}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="side-menu__icon"
                viewBox="0 0 256 256"
                style={{ width: 20, height: 20 }}
              >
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
              <span className="side-menu__label">Thème</span>
            </Link>
          </SpkTooltips>
        </div>

        {}
      </aside>

      {}
    </Fragment>
  )
}

export default Sidebar
