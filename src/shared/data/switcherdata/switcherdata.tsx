import {
  useState,
  type ClassAttributes,
  type InputHTMLAttributes,
  type JSX,
  type ChangeEvent,
} from 'react'
import { getState, setState } from '../../layouts-components/services/switcherServices'
import { DEFAULT_PRIMARY_RGB } from '../../../constants/themeDefaults'
import { type MenuItem, MENUITEMS } from '../../layouts-components/sidebar/nav'

const switcherSelector = (selector: unknown) => {
  if (typeof selector !== 'string' || selector.trim() === '') {
    return null
  }
  return document.querySelector<HTMLElement>(selector)
}
const switcherDoucmentIdSelector = (selector: string): HTMLElement | null => {
  return document.getElementById(selector)
}

const getDocumentElement = (): HTMLElement => {
  return document.documentElement
}

export const updateTheme = (themeType: string, clicked: string | boolean) => {
  const newState = {
    dataThemeMode: themeType === 'dark' ? 'dark' : 'light',
    dataHeaderStyles: themeType === 'transparent' ? 'transparent' : 'transparent',
    dataMenuStyles: themeType === 'dark' ? 'dark' : 'transparent',
    bodyBg: '',
    bodyBg2: '',
    inputBorder: '',
    formControlBg: '',
    lightRgb: '',
    gray: '',
  }
  setState(newState)
  localStorage.setItem(`vyzor${themeType}Theme`, themeType)
  localStorage.removeItem(`vyzor${themeType === 'dark' ? 'transparent' : 'dark'}Theme`)

  if (clicked === 'clicked') {
    localStorage.removeItem('bodyBg')
    localStorage.removeItem('bodyBg2')
    localStorage.removeItem('bgImg')
    localStorage.removeItem('vyzorheader')
    localStorage.removeItem('vyzormenu')
    localStorage.removeItem('lightRgb')
    localStorage.removeItem('formControlBg')
  }
}

export const setDirection = (direction: 'ltr' | 'rtl') => {
  const newState = {
    dir: direction,
  }

  setState(newState)

  if (direction === 'rtl') {
    localStorage.setItem('vyzorrtl', 'rtl')
    localStorage.removeItem('vyzorltr')
  } else {
    localStorage.removeItem('vyzorrtl')
  }
}

export function closeMenu() {
  const closeMenudata = (items: undefined | MenuItem[]) => {
    items?.forEach((item: MenuItem) => {
      item.active = false
      closeMenudata(item?.children)
    })
  }
  closeMenudata(MENUITEMS)
}

export const updateLayout = (layoutType: string) => {
  setTimeout(() => {
    switcherSelector('')?.click()
  }, 100)

  const newState = {
    dataNavLayout: layoutType === 'horizontal' ? 'horizontal' : 'vertical',
    dataVerticalStyle: layoutType === 'vertical' ? 'overlay' : '',
    dataNavStyle: localStorage.vyzornavstyles ? 'menu-click' : '',
    toggled: layoutType === 'vertical' ? '' : undefined,
  }

  setState(newState)
  localStorage.setItem('vyzorLayout', layoutType)

  if (layoutType === 'vertical') {
    localStorage.removeItem('vyzornavstyles')
  } else {
    localStorage.removeItem('vyzorverticalstyles')
  }

  const Sidebar: HTMLElement | null = switcherSelector('.main-menu')
  if (Sidebar) {
    Sidebar.style.marginInline = '0px'
  }

  closeMenu()
}

export const updateNavStyle = (actionType: string, toggledState: string) => {
  const newState = {
    dataNavStyle: actionType,
    toggled: toggledState,
    dataVerticalStyle: '',
  }

  setState(newState)
  localStorage.setItem('vyzornavstyles', actionType)
  localStorage.removeItem('vyzorverticalstyles')

  if (actionType === 'icon-click' || actionType === 'icon-hover') {
    const Sidebar: HTMLElement | null = switcherSelector('.main-menu')
    if (Sidebar) {
      Sidebar.style.marginInline = '0px'
    }
  }
}

export const DefaultMenu = () => {
  const newState = {
    dataVerticalStyle: 'overlay',
    dataNavLayout: 'vertical',
    toggled: '',
    dataNavStyle: '',
  }
  setState(newState)
  localStorage.setItem('vyzorverticalstyles', 'default')
  localStorage.removeItem('vyzornavstyles')
}

export const ClosedMenu = () => {
  const newState = {
    dataNavLayout: 'vertical',
    dataVerticalStyle: 'closed',
    toggled: 'close-menu-close',
  }
  setState(newState)
  localStorage.setItem('vyzorverticalstyles', 'closed')
  localStorage.removeItem('vyzornavstyles')
}

const IconTextOpenFn = () => {
  const html = getDocumentElement()
  if (html.getAttribute('data-toggled') === 'icon-text-close') {
    html.setAttribute('data-icon-text', 'open')
  }
}

const IconTextCloseFn = () => {
  const html = getDocumentElement()
  if (html.getAttribute('data-toggled') === 'icon-text-close') {
    html.removeAttribute('data-icon-text')
  }
}

export const IconText = () => {
  const newState = {
    dataNavLayout: 'vertical',
    dataVerticalStyle: 'icontext',
    toggled: 'icon-text-close',
    dataNavStyle: '',
  }
  setState(newState)
  localStorage.setItem('vyzorverticalstyles', 'icontext')
  localStorage.removeItem('vyzornavstyles')
  const MainContent = switcherSelector('.main-content')
  const appSidebar = switcherSelector('.app-sidebar')

  appSidebar?.addEventListener('click', () => {
    IconTextOpenFn()
  })

  MainContent?.addEventListener('click', () => {
    IconTextCloseFn()
  })
}

export const iconOverlayFn = () => {
  const newState = {
    dataNavLayout: 'vertical',
    dataVerticalStyle: 'overlay',
    toggled: 'icon-overlay-close',
  }
  setState(newState)
  localStorage.setItem('vyzorverticalstyles', 'overlay')
  localStorage.removeItem('vyzornavstyles')
  const icon = switcherDoucmentIdSelector('switcher-icon-overlay') as HTMLInputElement
  icon.checked = true

  const MainContent = switcherSelector('.main-content')
  const appSidebar = switcherSelector('.app-sidebar')

  if (appSidebar) {
    appSidebar.addEventListener('mouseenter', DetachedOpenFn)
    appSidebar.removeEventListener('mouseenter', DetachedOpenFn)
  }

  if (MainContent) {
    MainContent.addEventListener('mouseleave', DetachedCloseFn)
    MainContent.removeEventListener('mouseleave', DetachedCloseFn)
  }
}

function DetachedOpenFn() {
  const html = getDocumentElement()
  if (window.innerWidth > 992) {
    if (
      html.getAttribute('data-toggled') === 'detached-close' ||
      html.getAttribute('data-toggled') === 'icon-overlay-close'
    ) {
      html.setAttribute('data-icon-overlay', 'open')
    }
  }
}

function DetachedCloseFn() {
  const html = getDocumentElement()
  if (window.innerWidth > 992) {
    if (
      html.getAttribute('data-toggled') === 'detached-close' ||
      html.getAttribute('data-toggled') === 'icon-overlay-close'
    ) {
      html.removeAttribute('data-icon-overlay')
    }
  }
}

export const DetachedFn = () => {
  const newState = {
    dataNavLayout: 'vertical',
    dataVerticalStyle: 'detached',
    toggled: 'detached-close',
    dataNavStyle: '',
  }
  setState(newState)
  localStorage.setItem('vyzorverticalstyles', 'detached')
  localStorage.removeItem('vyzornavstyles')
  const MainContent = switcherSelector('.main-content')
  const appSidebar = switcherSelector('.app-sidebar')

  appSidebar?.addEventListener('click', () => {
    DetachedOpenFn()
  })
  MainContent?.addEventListener('click', () => {
    DetachedCloseFn()
  })
}

export const DoubletFn = () => {
  const newState = {
    dataNavLayout: 'vertical',
    dataVerticalStyle: 'doublemenu',
    toggled: 'double-menu-open',
    dataNavStyle: '',
  }
  setState(newState)

  localStorage.setItem('vyzorverticalstyles', 'doublemenu')
  localStorage.removeItem('vyzornavstyles')

  setTimeout(() => {
    if (!document.querySelector('.main-menu .slide.active ul')) {
      const theme = getState()
      const newState = {
        ...theme,
        toggled: 'double-menu-close',
      }
      setState(newState)
    }
  }, 100)
}

export const setPageStyle = (style: 'regular' | 'classic' | 'modern' | 'flat') => {
  const newState = {
    dataPageStyle: style,
  }

  setState(newState)
  localStorage.setItem(`vyzor${style}`, style.charAt(0).toUpperCase() + style.slice(1))

  const styles = ['regular', 'classic', 'modern', 'flat']
  styles.forEach(item => {
    if (item !== style) {
      localStorage.removeItem(`vyzor${item}`)
    }
  })
}

export const setLayout = (layout: 'default' | 'fullwidth' | 'boxed') => {
  const newState = {
    dataWidth: layout,
  }

  setState(newState)

  localStorage.setItem(`vyzor${layout}`, layout.charAt(0).toUpperCase() + layout.slice(1))

  const layouts = ['default', 'fullwidth', 'boxed']
  layouts.forEach(item => {
    if (item !== layout) {
      localStorage.removeItem(`vyzor${item}`)
    }
  })
}

export const setMenuPosition = (position: 'fixed' | 'scrollable') => {
  const newState = {
    dataMenuPosition: position,
  }

  setState(newState)

  localStorage.setItem(
    `vyzormenu${position}`,
    `Menu${position.charAt(0).toUpperCase() + position.slice(1)}`
  )
  const otherPosition = position === 'fixed' ? 'scrollable' : 'fixed'
  localStorage.removeItem(`vyzormenu${otherPosition}`)
}

export const setHeaderPosition = (position: 'fixed' | 'scrollable') => {
  const newState = {
    dataHeaderPosition: position,
  }

  setState(newState)

  localStorage.setItem(
    `vyzorheader${position}`,
    `Header${position.charAt(0).toUpperCase() + position.slice(1)}`
  )
  const otherPosition = position === 'fixed' ? 'scrollable' : 'fixed'
  localStorage.removeItem(`vyzorheader${otherPosition}`)
}

export const setMenuStyle = (style: string) => {
  localStorage.setItem('vyzormenu', style)

  const currentColor = localStorage.getItem('vyzormenu') ?? style
  const newState = {
    dataMenuStyles: currentColor,
  }
  setState(newState)
  localStorage.setItem('vyzormenu', style)
}

export const setHeaderStyle = (style: 'light' | 'dark' | 'color' | 'gradient' | 'transparent') => {
  const newState = {
    dataHeaderStyles: style,
  }

  setState(newState)
  localStorage.setItem('vyzorheader', style)
}

export const setPrimaryColor = (rgb: string) => {
  const newState = {
    colorPrimaryRgb: rgb,
  }

  setState(newState)
  localStorage.setItem('primaryRGB', rgb)
}

export const updateBackgroundColor = (
  bgColor1: string,
  bgColor2: string,
  clicked: boolean | string
) => {
  const newState = {
    bodyBg: bgColor1,
    bodyBg2: bgColor2,
    inputBorder: 'rgba(255,255,255,0.1)',
    lightRgb: bgColor2,
    formControlBg: `rgb(${bgColor2})`,
    dataThemeMode: 'dark',
    dataMenuStyles: 'dark',
    dataHeaderStyles: 'dark',
    gray: 'rgba(255,255,255,0.1)',
  }

  setState(newState)

  localStorage.setItem('bodyBg', bgColor1)
  localStorage.setItem('bodyBg2', bgColor2)
  localStorage.setItem('lightRgb', bgColor2)
  localStorage.setItem('formControlBg', `rgb(${bgColor2})`)
  localStorage.removeItem('vyzorlightTheme')
  localStorage.removeItem('vyzordarkTheme')
  if (clicked === 'clicked') {
    localStorage.removeItem('vyzorheader')
    localStorage.removeItem('vyzormenu')
  }
}

const ColorPicker = (
  props: JSX.IntrinsicAttributes &
    ClassAttributes<HTMLInputElement> &
    InputHTMLAttributes<HTMLInputElement>
) => {
  return (
    <div className="color-picker-input">
      <input type="color" {...props} />
    </div>
  )
}

const hexToRgb = (hex: string) => {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex)
  return result
    ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16),
      }
    : null
}

export const ThemePrimaryColor = () => {
  const [color, updateColor] = useState('#FFFFFF')
  const [rgb, _setRgb] = useState<{ colorPrimaryRgb: string }>({ colorPrimaryRgb: '' })

  const handleInput = (e: ChangeEvent<HTMLInputElement>) => {
    const newColor = e.target.value

    const { r, g, b }: { b: number; g: number; r: number } = hexToRgb(newColor) ?? {
      b: 0,
      g: 0,
      r: 0,
    }
    // Update color only if it's different
    if (color !== newColor) {
      updateColor(color)
    }

    if (rgb.colorPrimaryRgb !== `${r}  ${g} ${b}`) {
      const newState = {
        colorPrimaryRgb: `${r} , ${g} , ${b}`,
      }
      setState(newState)
      localStorage.setItem('dynamiccolor', `${r}, ${g}, ${b}`)
    }
  }

  return (
    <div className="Themeprimarycolor ">
      <ColorPicker onChange={handleInput} value={color} />
    </div>
  )
}

export const ThemeBackgroundColor = () => {
  const [state, updateState] = useState('#FFFFFF')

  const handleInput = (e: ChangeEvent<HTMLInputElement>) => {
    const rgbObj = hexToRgb(e.target.value)
    if (!rgbObj) return
    const { r, g, b } = rgbObj
    updateState(e.target.value)

    const newState = {
      bodyBg: `${r + 14}, ${g + 14}, ${b + 14}`,

      bodyBg2: `${r}, ${g}, ${b}`,
      inputBorder: 'rgba(255,255,255,0.1)',

      lightRgb: `${r + 5}, ${g + 5}, ${b + 5}`,

      formControlBg: `rgb(${r}, ${g}, ${b})`,
      dataThemeMode: 'dark',
      dataHeaderStyles: 'dark',
      dataMenuStyles: 'dark',

      gray: `rgb(${r}, ${g}, ${b})`,
    }
    setState(newState)

    localStorage.setItem('bodyBg', `${r}, ${g}, ${b}`)

    localStorage.setItem('bodyBg2', `${r + 14}, ${g + 14}, ${b + 14}`)

    localStorage.setItem('lightRgb', `${r + 5}, ${g + 5}, ${b + 5}`)

    localStorage.setItem('formControlBg', `rgb(${r}, ${g}, ${b})`)
    localStorage.removeItem('vyzormenu')
    localStorage.removeItem('vyzorheader')
    localStorage.removeItem('vyzorlightTheme')
    localStorage.removeItem('vyzordarkTheme')
  }

  return (
    <div className="Themebackgroundcolor ">
      <ColorPicker onChange={handleInput} value={state} />
    </div>
  )
}

export const setBgImage = (bgImageNumber: number) => {
  const bgImgKey = `bgimg${bgImageNumber}`

  const newState = {
    bgImg: bgImgKey,
  }

  setState(newState)

  for (let i = 1; i <= 5; i++) {
    if (i === bgImageNumber) {
      localStorage.setItem(`bgimage${i}`, bgImgKey)
    } else {
      localStorage.removeItem(`bgimage${i}`)
    }
  }
}

/** Theme/switcher keys only. Do not use `localStorage.clear()` — it wipes `auth_token` and OIDC user storage. */
export function clearThemeSwitcherLocalStorage(): void {
  const extraKeys = new Set([
    'bodyBg',
    'bodyBg2',
    'lightRgb',
    'formControlBg',
    'inputBorder',
    'gray',
    'bgImg',
    'dynamiccolor',
    'primaryRGB',
    'bgimage1',
    'bgimage2',
    'bgimage3',
    'bgimage4',
    'bgimage5',
  ])
  for (const key of Object.keys(localStorage)) {
    if (key.startsWith('vyzor') || extraKeys.has(key)) {
      localStorage.removeItem(key)
    }
  }
}

export const Reset = () => {
  const newState = {
    lang: 'en',
    dir: 'ltr',
    dataThemeMode: 'light',
    dataMenuStyles: 'transparent',
    dataNavLayout: 'vertical',
    dataHeaderStyles: 'transparent',
    dataVerticalStyle: 'doublemenu',
    dataNavStyle: '',
    horStyle: '',
    dataPageStyle: 'modern',
    dataWidth: 'fullwidth',
    dataMenuPosition: 'fixed',
    dataHeaderPosition: 'fixed',
    iconOverlay: '',
    colorPrimaryRgb: DEFAULT_PRIMARY_RGB,
    bodyBg: '',
    bodyBg2: '',
    inputBorder: '',
    lightRgb: '',
    formControlBg: '',
    gray: '',
    bgImg: '',
    loader: 'disable',
    iconText: '',
    toggled: 'double-menu-open',
    body: {
      class: '',
    },
  }

  setState(newState)
  clearThemeSwitcherLocalStorage()

  const slidesArrow = (selector: string) => document.querySelector(selector)
  const theme = getState()
  if (theme.dataVerticalStyle == 'doublemenu') {
    const doublemenuactive: null | Element = slidesArrow('.double-menu-active')
    if (doublemenuactive) {
      setState({ toggled: 'double-menu-open' })
    } else {
      setState({ toggled: 'double-menu-close' })
    }
  } else {
    setState({ toggled: '' })
  }
  const doubleRadio = switcherDoucmentIdSelector('switcher-double-menu') as HTMLInputElement
  if (doubleRadio) {
    doubleRadio.checked = true
  }
  localStorage.setItem('vyzorverticalstyles', 'doublemenu')
}

export const Reset1 = () => {
  const newState = {
    lang: 'en',
    dir: 'ltr',
    dataThemeMode: 'light',
    dataMenuStyles: 'light',
    dataNavLayout: 'horizontal',
    dataHeaderStyles: 'light',
    dataVerticalStyle: 'overlay',
    toggled: '',
    dataNavStyle: 'menu-click',
    horStyle: '',
    dataPageStyle: 'regular',
    dataWidth: 'fullwidth',
    dataMenuPosition: 'fixed',
    dataHeaderPosition: 'fixed',
    iconOverlay: '',
    colorPrimaryRgb: DEFAULT_PRIMARY_RGB,
    bodyBg: '',
    bodyBg2: '',
    inputBorder: '',
    lightRgb: '',
    formControlBg: '',
    gray: '',
    bgImg: '',
    loader: 'disable',
    iconText: '',
    body: {
      class: '',
    },
  }

  setState(newState)
  clearThemeSwitcherLocalStorage()
  const defaultRadio = switcherDoucmentIdSelector('switcher-default-menu') as HTMLInputElement
  if (defaultRadio) {
    defaultRadio.checked = true
  }
}

export const LocalStorageBackup = (setpageloading: (loading: boolean) => void) => {
  if (localStorage.vyzordarkTheme) updateTheme('dark', true)
  if (localStorage.vyzorlightTheme) updateTheme('light', true)

  if (localStorage.vyzorrtl) setDirection('rtl')

  if (localStorage.vyzorregular) setPageStyle('regular')
  if (localStorage.vyzorclassic) setPageStyle('classic')
  if (localStorage.vyzormodern) setPageStyle('modern')
  if (localStorage.vyzorflat) setPageStyle('flat')

  if (localStorage.vyzorfullwidth) setLayout('fullwidth')
  if (localStorage.vyzordefault) setLayout('default')
  if (localStorage.vyzorboxed) setLayout('boxed')

  if (localStorage.vyzormenufixed) setMenuPosition('fixed')
  if (localStorage.vyzormenuscrollable) setMenuPosition('scrollable')

  if (localStorage.vyzorheaderfixed) setHeaderPosition('fixed')
  if (localStorage.vyzorheaderscrollable) setHeaderPosition('scrollable')

  if (localStorage.bgimage1) setBgImage(1)
  if (localStorage.bgimage2) setBgImage(2)
  if (localStorage.bgimage3) setBgImage(3)
  if (localStorage.bgimage4) setBgImage(4)
  if (localStorage.bgimage5) setBgImage(5)

  if (localStorage.vyzornavstyles === 'menu-click')
    updateNavStyle('menu-click', 'menu-click-closed')
  if (localStorage.vyzornavstyles === 'menu-hover')
    updateNavStyle('menu-hover', 'menu-hover-closed')
  if (localStorage.vyzornavstyles === 'icon-click')
    updateNavStyle('icon-click', 'icon-click-closed')
  if (localStorage.vyzornavstyles === 'icon-hover')
    updateNavStyle('icon-hover', 'icon-hover-closed')

  if (localStorage.vyzorLayout == 'horizontal') updateLayout('horizontal')

  switch (localStorage.vyzormenu) {
    case 'light':
      setMenuStyle('light')
      break
    case 'dark':
      setMenuStyle('dark')
      break
    case 'color':
      setMenuStyle('color')
      break
    case 'gradient':
      setMenuStyle('gradient')
      break
    case 'transparent':
      setMenuStyle('transparent')
      break
    default:
      break
  }

  switch (localStorage.vyzorheader) {
    case 'light':
      setHeaderStyle('light')
      break
    case 'dark':
      setHeaderStyle('dark')
      break
    case 'color':
      setHeaderStyle('color')
      break
    case 'gradient':
      setHeaderStyle('gradient')
      break
    case 'transparent':
      setHeaderStyle('transparent')
      break
    default:
      break
  }

  switch (localStorage.primaryRGB) {
    case ' 42 ,16, 164':
      setPrimaryColor(' 42 ,16, 164')
      break
    case '125 ,0, 189':
      setPrimaryColor('125 ,0, 189')
      break
    case '4, 118, 141':
      setPrimaryColor('4, 118, 141')
      break
    case '138, 0, 32':
      setPrimaryColor('138, 0, 32')
      break
    case '9 ,124, 103':
      setPrimaryColor('9 ,124, 103')
      break
    default:
      break
  }

  switch (localStorage.bodyBg) {
    case '0,8,52':
      updateBackgroundColor('0,8,52', ' 14,22,66', true)
      break
    case '58, 0, 109':
      updateBackgroundColor('58, 0, 109', '72 ,14, 123', true)
      break
    case '0 ,59, 70':
      updateBackgroundColor('0 ,59, 70', '14, 73, 84', true)
      break
    case ' 65, 0, 0':
      updateBackgroundColor(' 65, 0, 0', '79 ,14, 14', true)
      break
    case '1 ,77, 46':
      updateBackgroundColor('1 ,77, 46', '15 ,91, 60', true)
      break
    default:
      break
  }

  if (localStorage.dynamiccolor) {
    const dynamiccolor: string | undefined = localStorage.getItem('dynamiccolor') ?? undefined
    const newState = {
      colorPrimaryRgb: dynamiccolor,
    }
    setState(newState)
  }

  if (localStorage.bodyBg) {
    const newState = {
      bodyBg: localStorage.bodyBg as string,
      bodyBg2: localStorage.bodyBg2 as string,
      dataThemeMode: 'dark',
      dataHeaderStyles:
        (localStorage.vyzorheader as string) ?? (localStorage.vyzordarkTheme ? 'dark' : 'dark'),
      lightRgb: localStorage.lightRgb as string,
      formControlBg: localStorage.formControlBg as string,
      inputBorder: localStorage.inputBorder as string,
      gray: localStorage.gray as string,
      dataMenuStyles:
        (localStorage.vyzormenu as string) ?? (localStorage.vyzordarkTheme ? 'dark' : 'dark'),
    }
    setState(newState)
  }

  if (localStorage.vyzorverticalstyles && localStorage.vyzorLayout !== 'horizontal') {
    const verticalstyles = localStorage.getItem('vyzorverticalstyles')

    switch (verticalstyles) {
      case 'default': {
        const defaultId = switcherDoucmentIdSelector('switcher-default-menu') as HTMLInputElement
        if (defaultId) {
          defaultId.checked = true
        }
        DefaultMenu()
        break
      }
      case 'closed': {
        const closedId = switcherDoucmentIdSelector('switcher-closed-menu') as HTMLInputElement
        if (closedId) {
          closedId.checked = true
        }
        ClosedMenu()
        break
      }
      case 'icontext': {
        const icontextId = switcherDoucmentIdSelector('switcher-icontext-menu') as HTMLInputElement
        if (icontextId) {
          icontextId.checked = true
        }
        IconText()
        break
      }
      case 'overlay': {
        const overlayId = switcherDoucmentIdSelector('switcher-icon-overlay') as HTMLInputElement
        if (overlayId) {
          overlayId.checked = true
        }
        iconOverlayFn()
        break
      }
      case 'detached': {
        const detachedId = switcherDoucmentIdSelector('switcher-detached') as HTMLInputElement
        if (detachedId) {
          detachedId.checked = true
        }
        DetachedFn()
        break
      }
      case 'doublemenu': {
        const doubleId = switcherDoucmentIdSelector('switcher-double-menu') as HTMLInputElement
        if (doubleId) {
          doubleId.checked = true
        }
        DoubletFn()
        break
      }
      default: {
        const defaultButton = switcherDoucmentIdSelector(
          'switcher-default-menu'
        ) as HTMLInputElement
        if (defaultButton) {
          defaultButton.checked = true
        }
        break
      }
    }
  }

  setpageloading(true)
}
