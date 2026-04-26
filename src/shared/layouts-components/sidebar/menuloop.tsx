import React, { Fragment, useEffect, useState } from 'react'
import { data$, getState } from '../services/switcherServices'
import { Link } from 'react-router-dom'
import SpkTooltips from '../../@spk-reusable-components/general-reusable/reusable-uielements/spk-tooltips'
import type { Subscription } from 'rxjs'
import type { MenuItem } from './nav.tsx'

type SwitcherState = ReturnType<typeof getState>

interface Props {
  MenuItems: MenuItem
  level?: number
  handleToMenu: (
    event: React.MouseEvent<HTMLElement>,
    item: MenuItem,
    arg?: unknown,
    isInner?: boolean
  ) => void
  HoverToggleInnerMenuFn: (event: React.MouseEvent<HTMLElement>, item: MenuItem) => void
}

/** Même marquup que vyzor-react-ts/final/sidebar/menuloop (styles = styles.css du thème). */
const Menuloop: React.FC<Props> = ({
  MenuItems,
  level = 1,
  handleToMenu,
  HoverToggleInnerMenuFn,
}) => {
  const handleClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault()
  }

  const [localVariable, setLocalVariable] = useState<SwitcherState>(getState())
  useEffect(() => {
    const subscription: Subscription = data$.subscribe(e => {
      setLocalVariable(e)
    })

    return () => {
      subscription.unsubscribe()
    }
  }, [])

  const children = MenuItems?.children ?? []

  return (
    <Fragment>
      <Link
        to="#!"
        className={`side-menu__item ${MenuItems?.selected ? 'active' : ''}`}
        onClick={event => {
          event.preventDefault()
          handleToMenu(event, MenuItems, undefined, level > 1)
        }}
        onMouseEnter={event => HoverToggleInnerMenuFn(event, MenuItems)}
      >
        <i className="ri-arrow-right-s-line side-menu__angle"></i>
        <span className={localVariable?.dataVerticalStyle === 'doublemenu' ? '' : 'd-none'}>
          {MenuItems.icon ? (
            <SpkTooltips placement="auto" title={MenuItems.title}>
              <div>{MenuItems.icon}</div>
            </SpkTooltips>
          ) : null}
        </span>
        {localVariable?.dataVerticalStyle !== 'doublemenu' ? MenuItems.icon : null}
        <span className={level === 1 ? 'side-menu__label' : ''}>
          {MenuItems.title} {MenuItems.badgetxt ? <span> {MenuItems.badgetxt} </span> : null}
        </span>
      </Link>

      <ul
        className={`slide-menu child${level}  
      ${MenuItems.active && level === 1 && localVariable?.dataVerticalStyle === 'doublemenu' ? 'double-menu-active' : ''} 
      ${MenuItems?.dirchange ? 'force-left' : ''} `}
        style={MenuItems?.active ? { display: 'block' } : { display: 'none' }}
      >
        {level <= 1 ? (
          <li className="slide side-menu__label1">
            <Link to="#!">{MenuItems.title} </Link>
          </li>
        ) : null}
        {children.map((firstlevel: MenuItem) => (
          <li
            className={`${firstlevel?.menutitle ? 'slide__category' : ''} ${firstlevel.type === 'empty' ? 'slide' : ''} ${firstlevel.type === 'link' ? 'slide' : ''} ${firstlevel.type === 'sub' ? 'slide has-sub' : ''} ${firstlevel.active ? 'open' : ''} ${firstlevel.selected ? 'active' : ''}`}
            key={firstlevel.path ?? firstlevel.title ?? firstlevel.menutitle ?? 'item'}
          >
            {firstlevel.type === 'link' ? (
              <Link
                to={firstlevel.path ?? '#!'}
                className={`side-menu__item ${firstlevel?.selected ? 'active' : ''}`}
              >
                {firstlevel.icon}
                <span className="">
                  {firstlevel.title}{' '}
                  {firstlevel.badgetxt ? <span> {firstlevel.badgetxt}</span> : null}
                </span>
              </Link>
            ) : null}
            {firstlevel.type === 'empty' ? (
              <Link to="#!" className={`side-menu__item`} onClick={handleClick}>
                {firstlevel.icon}
                {firstlevel.title}
              </Link>
            ) : null}
            {firstlevel.type === 'sub' ? (
              <Menuloop
                MenuItems={firstlevel}
                handleToMenu={handleToMenu}
                level={level + 1}
                HoverToggleInnerMenuFn={HoverToggleInnerMenuFn}
              />
            ) : null}
          </li>
        ))}
      </ul>
    </Fragment>
  )
}

export default Menuloop
