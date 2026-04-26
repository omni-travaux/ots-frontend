import React, { Fragment, use, useEffect, useState } from 'react'
import {
  Col,
  Form,
  Nav,
  Offcanvas,
  OffcanvasBody,
  OffcanvasHeader,
  OffcanvasTitle,
  Row,
  TabContainer,
  TabContent,
  TabPane,
} from 'react-bootstrap'
import { data$, getState } from '../services/switcherServices'
import { Link } from 'react-router-dom'
import SpkButton from '../../@spk-reusable-components/general-reusable/reusable-uielements/spk-buttons'
import SpkTooltips from '../../@spk-reusable-components/general-reusable/reusable-uielements/spk-tooltips'
import {
  ClosedMenu,
  DefaultMenu,
  DetachedFn,
  DoubletFn,
  iconOverlayFn,
  IconText,
  Reset,
  ThemeBackgroundColor,
  ThemePrimaryColor,
  setBgImage,
  setDirection,
  setPageStyle,
  setLayout,
  setMenuPosition,
  setHeaderPosition,
  setMenuStyle,
  setHeaderStyle,
  setPrimaryColor,
  updateTheme,
  updateLayout,
  updateNavStyle,
  updateBackgroundColor,
  LocalStorageBackup,
} from '../../data/switcherdata/switcherdata'
import { Initialload } from '../../../contextapi'

interface SwitcherProps {
  show?: boolean
  handleClose?: () => void
}

const Switcher: React.FC<SwitcherProps> = ({ show, handleClose }) => {
  const [variable, setVariable] = useState(getState())
  useEffect(() => {
    const subscription = data$.subscribe(e => {
      setVariable(e)
    })

    return () => {
      subscription.unsubscribe()
    }
  }, [])
  const theme = use(Initialload)

  useEffect(() => {
    if (theme && !theme.pageloading) {
      LocalStorageBackup(theme.setpageloading)
    }
  }, [theme])

  return (
    <Fragment>
      <TabContainer defaultActiveKey={0}>
        <Offcanvas
          className="offcanvas-end erp-theme-switcher"
          placement="end"
          show={show ?? false}
          onHide={() => handleClose?.()}
          tabIndex={-1}
          id="switcher-canvas"
          aria-labelledby="offcanvasRightLabel"
        >
          <OffcanvasHeader className="border-bottom d-block p-0 erp-theme-switcher__header">
            <div className="d-flex align-items-center justify-content-between p-3">
              <OffcanvasTitle className="text-default" id="offcanvasRightLabel">
                Thème & interface
              </OffcanvasTitle>
              <SpkButton
                Buttontype="button"
                Buttonvariant=""
                Customclass="btn-close"
                onClickfunc={handleClose}
                data-bs-dismiss="offcanvas"
                aria-label="Fermer le panneau"
              ></SpkButton>
            </div>
            <nav className="border-top border-block-start-dashed" aria-label="Sections du thème">
              <Nav className="nav-tabs nav-justified" id="switcher-main-tab" role="tablist">
                <Nav.Link
                  as="button"
                  eventKey={0}
                  id="switcher-home-tab"
                  data-bs-toggle="tab"
                  data-bs-target="#switcher-home"
                  type="button"
                  role="tab"
                  aria-controls="switcher-home"
                  aria-selected="true"
                >
                  Mise en page
                </Nav.Link>
                <Nav.Link
                  as="button"
                  eventKey={1}
                  id="switcher-profile-tab"
                  data-bs-toggle="tab"
                  data-bs-target="#switcher-profile"
                  type="button"
                  role="tab"
                  aria-controls="switcher-profile"
                  aria-selected="false"
                >
                  Couleurs
                </Nav.Link>
              </Nav>
            </nav>
          </OffcanvasHeader>
          <OffcanvasBody>
            <TabContent id="nav-tabContent">
              <TabPane
                eventKey={0}
                className="fade border-0 p-0 "
                id="switcher-home"
                role="tabpanel"
                aria-labelledby="switcher-home-tab"
                tabIndex={0}
              >
                <div className="">
                  <p className="switcher-style-head">Mode d&apos;affichage :</p>
                  <Row className="switcher-style gx-0">
                    <Col className="col-4">
                      <Form.Check className="form-check switch-select">
                        <Form.Check.Label
                          className="form-check-label"
                          htmlFor="switcher-light-theme"
                        >
                          Clair
                        </Form.Check.Label>
                        <Form.Check.Input
                          className="form-check-input"
                          type="radio"
                          name="theme-style"
                          id="switcher-light-theme"
                          checked={variable.dataThemeMode === 'light'}
                          onClick={() => {
                            updateTheme('light', 'clicked')
                          }}
                        />
                      </Form.Check>
                    </Col>
                    <Col className="col-4">
                      <Form.Check className="form-check switch-select">
                        <Form.Check.Label
                          className="form-check-label"
                          htmlFor="switcher-dark-theme"
                        >
                          Sombre
                        </Form.Check.Label>
                        <Form.Check.Input
                          className="form-check-input"
                          type="radio"
                          name="theme-style"
                          id="switcher-dark-theme"
                          checked={variable.dataThemeMode === 'dark'}
                          onClick={() => {
                            updateTheme('dark', 'clicked')
                          }}
                        />
                      </Form.Check>
                    </Col>
                  </Row>
                </div>
                <div className="">
                  <p className="switcher-style-head">Sens de lecture :</p>
                  <Row className="switcher-style gx-0">
                    <Col className="col-4">
                      <Form.Check className="form-check switch-select">
                        <Form.Check.Label className="form-check-label" htmlFor="switcher-ltr">
                          Gauche à droite
                        </Form.Check.Label>
                        <Form.Check.Input
                          className="form-check-input"
                          type="radio"
                          name="direction"
                          id="switcher-ltr"
                          checked={variable.dir === 'ltr'}
                          onClick={() => {
                            setDirection('ltr')
                          }}
                        />
                      </Form.Check>
                    </Col>
                    <Col className="col-4">
                      <Form.Check className="form-check switch-select">
                        <Form.Check.Label className="form-check-label" htmlFor="switcher-rtl">
                          Droite à gauche
                        </Form.Check.Label>
                        <Form.Check.Input
                          className="form-check-input"
                          type="radio"
                          name="direction"
                          id="switcher-rtl"
                          checked={variable.dir === 'rtl'}
                          onClick={() => {
                            setDirection('rtl')
                          }}
                        />
                      </Form.Check>
                    </Col>
                  </Row>
                </div>
                <div className="">
                  <p className="switcher-style-head">Type de navigation :</p>
                  <Row className="row switcher-style gx-0">
                    <Col className="col-4">
                      <Form.Check className="form-check switch-select">
                        <Form.Check.Label className="form-check-label" htmlFor="switcher-vertical">
                          Verticale
                        </Form.Check.Label>
                        <Form.Check.Input
                          className="form-check-input"
                          type="radio"
                          name="navigation-style"
                          id="switcher-vertical"
                          checked={variable.dataNavLayout === 'vertical'}
                          onClick={() => {
                            updateLayout('vertical')
                          }}
                        />
                      </Form.Check>
                    </Col>
                    <Col className="col-4">
                      <Form.Check className="form-check switch-select">
                        <Form.Check.Label
                          className="form-check-label"
                          htmlFor="switcher-horizontal"
                        >
                          Horizontale
                        </Form.Check.Label>
                        <Form.Check.Input
                          className="form-check-input"
                          type="radio"
                          name="navigation-style"
                          id="switcher-horizontal"
                          checked={variable.dataNavLayout === 'horizontal'}
                          onClick={() => {
                            updateLayout('horizontal')
                          }}
                        />
                      </Form.Check>
                    </Col>
                  </Row>
                </div>
                <div className="navigation-menu-styles">
                  <p className="switcher-style-head">Comportement du menu :</p>
                  <Row className="row switcher-style gx-0 pb-2 gy-2">
                    <Col className="col-4">
                      <Form.Check className="form-check switch-select">
                        <Form.Check.Label
                          className="form-check-label"
                          htmlFor="switcher-menu-click"
                        >
                          Menu au clic
                        </Form.Check.Label>
                        <Form.Check.Input
                          className="form-check-input"
                          type="radio"
                          name="navigation-menu-styles"
                          id="switcher-menu-click"
                          checked={variable.dataNavStyle === 'menu-click'}
                          onClick={() => {
                            updateNavStyle('menu-click', 'menu-click-closed')
                          }}
                        />
                      </Form.Check>
                    </Col>
                    <Col className="col-4">
                      <Form.Check className="form-check switch-select">
                        <Form.Check.Label
                          className="form-check-label"
                          htmlFor="switcher-menu-hover"
                        >
                          Menu au survol
                        </Form.Check.Label>
                        <Form.Check.Input
                          className="form-check-input"
                          type="radio"
                          name="navigation-menu-styles"
                          id="switcher-menu-hover"
                          checked={variable.dataNavStyle === 'menu-hover'}
                          onClick={() => {
                            updateNavStyle('menu-hover', 'menu-hover-closed')
                          }}
                        />
                      </Form.Check>
                    </Col>
                    <Col className="col-4">
                      <Form.Check className="form-check switch-select">
                        <Form.Check.Label
                          className="form-check-label"
                          htmlFor="switcher-icon-click"
                        >
                          Icônes (clic)
                        </Form.Check.Label>
                        <Form.Check.Input
                          className="form-check-input"
                          type="radio"
                          name="navigation-menu-styles"
                          id="switcher-icon-click"
                          checked={variable.dataNavStyle === 'icon-click'}
                          onClick={() => {
                            updateNavStyle('icon-click', 'icon-click-closed')
                          }}
                        />
                      </Form.Check>
                    </Col>
                    <Col className="col-4">
                      <Form.Check className="form-check switch-select">
                        <Form.Check.Label
                          className="form-check-label"
                          htmlFor="switcher-icon-hover"
                        >
                          Icônes (survol)
                        </Form.Check.Label>
                        <Form.Check.Input
                          className="form-check-input"
                          type="radio"
                          name="navigation-menu-styles"
                          id="switcher-icon-hover"
                          checked={variable.dataNavStyle === 'icon-hover'}
                          onClick={() => {
                            updateNavStyle('icon-hover', 'icon-hover-closed')
                          }}
                        />
                      </Form.Check>
                    </Col>
                  </Row>
                </div>
                <div className="sidemenu-layout-styles">
                  <p className="switcher-style-head">Style du menu latéral :</p>
                  <Row className="row switcher-style gx-0 pb-2 gy-2">
                    <Col sm={6} className="col-sm-6">
                      <Form.Check className="form-check switch-select">
                        <Form.Check.Label
                          className="form-check-label"
                          htmlFor="switcher-default-menu"
                        >
                          Menu par défaut
                        </Form.Check.Label>
                        <Form.Check.Input
                          className="form-check-input"
                          type="radio"
                          name="sidemenu-layout-styles"
                          id="switcher-default-menu"
                          checked={
                            variable.dataNavLayout === 'vertical' &&
                            variable.dataVerticalStyle === 'overlay' &&
                            (variable.toggled === '' || !variable.toggled)
                          }
                          onClick={DefaultMenu}
                        />
                      </Form.Check>
                    </Col>
                    <Col sm={6} className="col-sm-6">
                      <Form.Check className="form-check switch-select">
                        <Form.Check.Label
                          className="form-check-label"
                          htmlFor="switcher-closed-menu"
                        >
                          Menu replié
                        </Form.Check.Label>
                        <Form.Check.Input
                          className="form-check-input"
                          type="radio"
                          name="sidemenu-layout-styles"
                          id="switcher-closed-menu"
                          checked={variable.dataVerticalStyle === 'closed'}
                          onClick={ClosedMenu}
                        />
                      </Form.Check>
                    </Col>
                    <Col sm={6} className="col-sm-6">
                      <Form.Check className="form-check switch-select">
                        <Form.Check.Label
                          className="form-check-label"
                          htmlFor="switcher-icontext-menu"
                        >
                          Icônes + texte
                        </Form.Check.Label>
                        <Form.Check.Input
                          className="form-check-input"
                          type="radio"
                          name="sidemenu-layout-styles"
                          id="switcher-icontext-menu"
                          checked={variable.toggled === 'icon-text-close'}
                          onClick={IconText}
                        />
                      </Form.Check>
                    </Col>
                    <Col sm={6} className="col-sm-6">
                      <Form.Check className="form-check switch-select">
                        <Form.Check.Label
                          className="form-check-label"
                          htmlFor="switcher-icon-overlay"
                        >
                          Icônes en superposition
                        </Form.Check.Label>
                        <Form.Check.Input
                          className="form-check-input"
                          type="radio"
                          name="sidemenu-layout-styles"
                          id="switcher-icon-overlay"
                          checked={variable.toggled === 'icon-overlay-close'}
                          onClick={iconOverlayFn}
                        />
                      </Form.Check>
                    </Col>
                    <Col sm={6} className="col-sm-6">
                      <Form.Check className="form-check switch-select">
                        <Form.Check.Label className="form-check-label" htmlFor="switcher-detached">
                          Détaché
                        </Form.Check.Label>
                        <Form.Check.Input
                          className="form-check-input"
                          type="radio"
                          name="sidemenu-layout-styles"
                          id="switcher-detached"
                          checked={variable.toggled === 'detached-close'}
                          onClick={DetachedFn}
                        />
                      </Form.Check>
                    </Col>
                    <Col sm={6} className="col-sm-6">
                      <Form.Check className="form-check switch-select">
                        <Form.Check.Label
                          className="form-check-label"
                          htmlFor="switcher-double-menu"
                        >
                          Double menu
                        </Form.Check.Label>
                        <Form.Check.Input
                          className="form-check-input"
                          type="radio"
                          name="sidemenu-layout-styles"
                          id="switcher-double-menu"
                          checked={variable.dataVerticalStyle === 'doublemenu'}
                          onClick={DoubletFn}
                        />
                      </Form.Check>
                    </Col>
                  </Row>
                </div>
                <div className="">
                  <p className="switcher-style-head">Style de page :</p>
                  <Row className="row switcher-style gx-0 ">
                    <Col xl={3} className=" col-6">
                      <Form.Check className="form-check switch-select">
                        <Form.Check.Label className="form-check-label" htmlFor="switcher-regular">
                          Standard
                        </Form.Check.Label>
                        <Form.Check.Input
                          className="form-check-input"
                          type="radio"
                          name="page-styles"
                          id="switcher-regular"
                          checked={variable.dataPageStyle === 'regular'}
                          onClick={() => {
                            setPageStyle('regular')
                          }}
                        />
                      </Form.Check>
                    </Col>
                    <Col xl={3} className=" col-6">
                      <Form.Check className="form-check switch-select">
                        <Form.Check.Label className="form-check-label" htmlFor="switcher-classic">
                          Classique
                        </Form.Check.Label>
                        <Form.Check.Input
                          className="form-check-input"
                          type="radio"
                          name="page-styles"
                          id="switcher-classic"
                          checked={variable.dataPageStyle === 'classic'}
                          onClick={() => {
                            setPageStyle('classic')
                          }}
                        />
                      </Form.Check>
                    </Col>
                    <Col xl={3} className=" col-6">
                      <Form.Check className="form-check switch-select">
                        <Form.Check.Label className="form-check-label" htmlFor="switcher-modern">
                          Moderne
                        </Form.Check.Label>
                        <Form.Check.Input
                          className="form-check-input"
                          type="radio"
                          name="page-styles"
                          id="switcher-modern"
                          checked={variable.dataPageStyle === 'modern'}
                          onClick={() => {
                            setPageStyle('modern')
                          }}
                        />
                      </Form.Check>
                    </Col>
                    <Col xl={3} className=" col-6">
                      <Form.Check className="form-check switch-select">
                        <Form.Check.Label className="form-check-label" htmlFor="switcher-flat">
                          Plat
                        </Form.Check.Label>
                        <Form.Check.Input
                          className="form-check-input"
                          type="radio"
                          name="page-styles"
                          id="switcher-flat"
                          checked={variable.dataPageStyle === 'flat'}
                          onClick={() => {
                            setPageStyle('flat')
                          }}
                        />
                      </Form.Check>
                    </Col>
                  </Row>
                </div>
                <div className="">
                  <p className="switcher-style-head">Largeur de mise en page :</p>
                  <Row className="row switcher-style gx-0">
                    <Col className="col-4">
                      <Form.Check className="form-check switch-select">
                        <Form.Check.Label
                          className="form-check-label"
                          htmlFor="switcher-default-width"
                        >
                          Par défaut
                        </Form.Check.Label>
                        <Form.Check.Input
                          className="form-check-input"
                          type="radio"
                          name="layout-width"
                          id="switcher-default-width"
                          checked={variable.dataWidth === 'default'}
                          onClick={() => {
                            setLayout('default')
                          }}
                        />
                      </Form.Check>
                    </Col>
                    <Col className="col-5">
                      <Form.Check className="form-check switch-select">
                        <Form.Check.Label
                          className="form-check-label"
                          htmlFor="switcher-full-width"
                        >
                          Pleine largeur
                        </Form.Check.Label>
                        <Form.Check.Input
                          className="form-check-input"
                          type="radio"
                          name="layout-width"
                          id="switcher-full-width"
                          checked={variable.dataWidth === 'fullwidth'}
                          onClick={() => {
                            setLayout('fullwidth')
                          }}
                        />
                      </Form.Check>
                    </Col>
                    <Col className="col-3">
                      <Form.Check className="form-check switch-select">
                        <Form.Check.Label className="form-check-label" htmlFor="switcher-boxed">
                          Encadré
                        </Form.Check.Label>
                        <Form.Check.Input
                          className="form-check-input"
                          type="radio"
                          name="layout-width"
                          id="switcher-boxed"
                          checked={variable.dataWidth === 'boxed'}
                          onClick={() => {
                            setLayout('boxed')
                          }}
                        />
                      </Form.Check>
                    </Col>
                  </Row>
                </div>
                <div className="">
                  <p className="switcher-style-head">Position du menu :</p>
                  <Row className="row switcher-style gx-0">
                    <Col className="col-4">
                      <Form.Check className="form-check switch-select">
                        <Form.Check.Label
                          className="form-check-label"
                          htmlFor="switcher-menu-fixed"
                        >
                          Fixe
                        </Form.Check.Label>
                        <Form.Check.Input
                          className="form-check-input"
                          type="radio"
                          name="menu-positions"
                          id="switcher-menu-fixed"
                          checked={variable.dataMenuPosition === 'fixed'}
                          onClick={() => {
                            setMenuPosition('fixed')
                          }}
                        />
                      </Form.Check>
                    </Col>
                    <Col className="col-4">
                      <Form.Check className="form-check switch-select">
                        <Form.Check.Label
                          className="form-check-label"
                          htmlFor="switcher-menu-scroll"
                        >
                          Défilant
                        </Form.Check.Label>
                        <Form.Check.Input
                          className="form-check-input"
                          type="radio"
                          name="menu-positions"
                          id="switcher-menu-scroll"
                          checked={variable.dataMenuPosition === 'scrollable'}
                          onClick={() => {
                            setMenuPosition('scrollable')
                          }}
                        />
                      </Form.Check>
                    </Col>
                  </Row>
                </div>
                <div className="">
                  <p className="switcher-style-head">Position de l&apos;en-tête :</p>
                  <Row className="row switcher-style gx-0">
                    <Col className="col-4">
                      <Form.Check className="form-check switch-select">
                        <Form.Check.Label
                          className="form-check-label"
                          htmlFor="switcher-header-fixed"
                        >
                          Fixe
                        </Form.Check.Label>
                        <Form.Check.Input
                          className="form-check-input"
                          type="radio"
                          name="header-positions"
                          id="switcher-header-fixed"
                          checked={variable.dataHeaderPosition === 'fixed'}
                          onClick={() => {
                            setHeaderPosition('fixed')
                          }}
                        />
                      </Form.Check>
                    </Col>
                    <Col className="col-4">
                      <Form.Check className="form-check switch-select">
                        <Form.Check.Label
                          className="form-check-label"
                          htmlFor="switcher-header-scroll"
                        >
                          Défilant
                        </Form.Check.Label>
                        <Form.Check.Input
                          className="form-check-input"
                          type="radio"
                          name="header-positions"
                          id="switcher-header-scroll"
                          checked={variable.dataHeaderPosition === 'scrollable'}
                          onClick={() => {
                            setHeaderPosition('scrollable')
                          }}
                        />
                      </Form.Check>
                    </Col>
                  </Row>
                </div>
              </TabPane>
              <TabPane
                eventKey={1}
                className="fade border-0 p-0"
                id="switcher-profile"
                role="tabpanel"
                aria-labelledby="switcher-profile-tab"
                tabIndex={1}
              >
                <div>
                  <div className="theme-colors">
                    <p className="switcher-style-head">Couleurs du menu :</p>
                    <div className="d-flex switcher-style pb-2">
                      <Form.Check className="form-check switch-select me-3">
                        <SpkTooltips placement="top" title="Menu clair">
                          <Form.Check.Input
                            className="form-check-input color-input color-white"
                            data-bs-toggle="tooltip"
                            data-bs-placement="top"
                            title="Menu clair"
                            type="radio"
                            name="menu-colors"
                            id="switcher-menu-light"
                            checked={variable.dataMenuStyles === 'light'}
                            onClick={() => {
                              setMenuStyle('light')
                            }}
                          />
                        </SpkTooltips>
                      </Form.Check>
                      <Form.Check className="form-check switch-select me-3">
                        <SpkTooltips placement="top" title="Menu sombre">
                          <Form.Check.Input
                            className="form-check-input color-input color-dark"
                            data-bs-toggle="tooltip"
                            data-bs-placement="top"
                            title="Menu sombre"
                            type="radio"
                            name="menu-colors"
                            id="switcher-menu-dark"
                            checked={variable.dataMenuStyles === 'dark'}
                            onClick={() => {
                              setMenuStyle('dark')
                            }}
                          />
                        </SpkTooltips>
                      </Form.Check>
                      <Form.Check className="form-check switch-select me-3">
                        <SpkTooltips placement="top" title="Menu en couleur">
                          <Form.Check.Input
                            className="form-check-input color-input color-primary"
                            data-bs-toggle="tooltip"
                            data-bs-placement="top"
                            title="Menu en couleur"
                            type="radio"
                            name="menu-colors"
                            id="switcher-menu-primary"
                            checked={variable.dataMenuStyles === 'color'}
                            onClick={() => {
                              setMenuStyle('color')
                            }}
                          />
                        </SpkTooltips>
                      </Form.Check>
                      <Form.Check className="form-check switch-select me-3">
                        <SpkTooltips placement="top" title="Menu en dégradé">
                          <Form.Check.Input
                            className="form-check-input color-input color-gradient"
                            data-bs-toggle="tooltip"
                            data-bs-placement="top"
                            title="Menu en dégradé"
                            type="radio"
                            name="menu-colors"
                            id="switcher-menu-gradient"
                            checked={variable.dataMenuStyles === 'gradient'}
                            onClick={() => {
                              setMenuStyle('gradient')
                            }}
                          />
                        </SpkTooltips>
                      </Form.Check>
                      <Form.Check className="form-check switch-select me-3">
                        <SpkTooltips placement="top" title="Menu transparent">
                          <Form.Check.Input
                            className="form-check-input color-input color-transparent"
                            data-bs-toggle="tooltip"
                            data-bs-placement="top"
                            title="Menu transparent"
                            type="radio"
                            name="menu-colors"
                            id="switcher-menu-transparent"
                            checked={variable.dataMenuStyles === 'transparent'}
                            onClick={() => {
                              setMenuStyle('transparent')
                            }}
                          />
                        </SpkTooltips>
                      </Form.Check>
                    </div>
                    <div className="px-4 pb-3 text-muted fs-11">
                      Astuce : pour appliquer la couleur d’accent au menu, choisis d’abord la
                      couleur principale ci-dessous.
                    </div>
                  </div>
                  <div className="theme-colors">
                    <p className="switcher-style-head">Couleurs de l&apos;en-tête :</p>
                    <div className="d-flex switcher-style pb-2">
                      <Form.Check className="form-check switch-select me-3">
                        <SpkTooltips placement="top" title="En-tête clair">
                          <Form.Check.Input
                            className="form-check-input color-input color-white"
                            data-bs-toggle="tooltip"
                            data-bs-placement="top"
                            title="En-tête clair"
                            type="radio"
                            name="header-colors"
                            id="switcher-header-light"
                            checked={variable.dataHeaderStyles === 'light'}
                            onClick={() => {
                              setHeaderStyle('light')
                            }}
                          />
                        </SpkTooltips>
                      </Form.Check>
                      <Form.Check className="form-check switch-select me-3">
                        <SpkTooltips placement="top" title="En-tête sombre">
                          <Form.Check.Input
                            className="form-check-input color-input color-dark"
                            data-bs-toggle="tooltip"
                            data-bs-placement="top"
                            title="En-tête sombre"
                            type="radio"
                            name="header-colors"
                            id="switcher-header-dark"
                            checked={variable.dataHeaderStyles === 'dark'}
                            onClick={() => {
                              setHeaderStyle('dark')
                            }}
                          />
                        </SpkTooltips>
                      </Form.Check>
                      <Form.Check className="form-check switch-select me-3">
                        <SpkTooltips placement="top" title="En-tête en couleur">
                          <Form.Check.Input
                            className="form-check-input color-input color-primary"
                            data-bs-toggle="tooltip"
                            data-bs-placement="top"
                            title="En-tête en couleur"
                            type="radio"
                            name="header-colors"
                            id="switcher-header-primary"
                            checked={variable.dataHeaderStyles === 'color'}
                            onClick={() => {
                              setHeaderStyle('color')
                            }}
                          />
                        </SpkTooltips>
                      </Form.Check>
                      <Form.Check className="form-check switch-select me-3">
                        <SpkTooltips placement="top" title="En-tête en dégradé">
                          <Form.Check.Input
                            className="form-check-input color-input color-gradient"
                            data-bs-toggle="tooltip"
                            data-bs-placement="top"
                            title="En-tête en dégradé"
                            type="radio"
                            name="header-colors"
                            id="switcher-header-gradient"
                            checked={variable.dataHeaderStyles === 'gradient'}
                            onClick={() => {
                              setHeaderStyle('gradient')
                            }}
                          />
                        </SpkTooltips>
                      </Form.Check>
                      <Form.Check className="form-check switch-select me-3">
                        <SpkTooltips placement="top" title="En-tête transparent">
                          <Form.Check.Input
                            className="form-check-input color-input color-transparent"
                            data-bs-toggle="tooltip"
                            data-bs-placement="top"
                            title="En-tête transparent"
                            type="radio"
                            name="header-colors"
                            id="switcher-header-transparent"
                            checked={variable.dataHeaderStyles === 'transparent'}
                            onClick={() => {
                              setHeaderStyle('transparent')
                            }}
                          />
                        </SpkTooltips>
                      </Form.Check>
                    </div>
                    <div className="px-4 pb-3 text-muted fs-11">
                      Astuce : pour appliquer la couleur d’accent à l’en-tête, choisis d’abord la
                      couleur principale ci-dessous.
                    </div>
                  </div>
                  <div className="theme-colors">
                    <p className="switcher-style-head">Couleur principale :</p>
                    <div className="d-flex flex-wrap align-items-center switcher-style">
                      <Form.Check className="form-check switch-select me-3">
                        <Form.Check.Input
                          className="form-check-input color-input color-primary-1"
                          type="radio"
                          name="theme-primary"
                          id="switcher-primary"
                          checked={variable.colorPrimaryRgb === ' 42 ,16, 164'}
                          onClick={() => {
                            setPrimaryColor(' 42 ,16, 164')
                          }}
                        />
                      </Form.Check>
                      <Form.Check className="form-check switch-select me-3">
                        <Form.Check.Input
                          className="form-check-input color-input color-primary-2"
                          type="radio"
                          name="theme-primary"
                          id="switcher-primary1"
                          checked={variable.colorPrimaryRgb === '125 ,0, 189'}
                          onClick={() => {
                            setPrimaryColor('125 ,0, 189')
                          }}
                        />
                      </Form.Check>
                      <Form.Check className="form-check switch-select me-3">
                        <Form.Check.Input
                          className="form-check-input color-input color-primary-3"
                          type="radio"
                          name="theme-primary"
                          id="switcher-primary2"
                          checked={variable.colorPrimaryRgb === '4, 118, 141'}
                          onClick={() => {
                            setPrimaryColor('4, 118, 141')
                          }}
                        />
                      </Form.Check>
                      <Form.Check className="form-check switch-select me-3">
                        <Form.Check.Input
                          className="form-check-input color-input color-primary-4"
                          type="radio"
                          name="theme-primary"
                          id="switcher-primary3"
                          checked={variable.colorPrimaryRgb === '138, 0, 32'}
                          onClick={() => {
                            setPrimaryColor('138, 0, 32')
                          }}
                        />
                      </Form.Check>
                      <Form.Check className="form-check switch-select me-3">
                        <Form.Check.Input
                          className="form-check-input color-input color-primary-5"
                          type="radio"
                          name="theme-primary"
                          id="switcher-primary4"
                          checked={variable.colorPrimaryRgb === '9 ,124, 103'}
                          onClick={() => {
                            setPrimaryColor('9 ,124, 103')
                          }}
                        />
                      </Form.Check>
                      <Form.Check className="form-check switch-select ps-0 mt-1 color-primary-light">
                        <div className="theme-container-primary">
                          <SpkButton Customclass="">Principale</SpkButton>
                        </div>
                        <div className="pickr-container-primary">
                          <div className="pickr">
                            <SpkButton
                              Customclass="pcr-button btn-primary"
                              onClickfunc={ele => {
                                if (ele.currentTarget.querySelector('input')) {
                                  ele.currentTarget.querySelector('input')?.click()
                                }
                              }}
                            >
                              <ThemePrimaryColor />
                            </SpkButton>
                          </div>
                        </div>
                      </Form.Check>
                    </div>
                  </div>
                  <div className="theme-colors">
                    <p className="switcher-style-head">Arrière-plan général :</p>
                    <div className="d-flex flex-wrap align-items-center switcher-style">
                      <Form.Check className="form-check switch-select me-3">
                        <Form.Check.Input
                          className="form-check-input color-input color-bg-1"
                          type="radio"
                          name="theme-background"
                          id="switcher-background"
                          checked={variable.bodyBg === '0,8,52'}
                          onClick={() => {
                            updateBackgroundColor('0,8,52', ' 14,22,66', 'clicked')
                          }}
                        />
                      </Form.Check>
                      <Form.Check className="form-check switch-select me-3">
                        <Form.Check.Input
                          className="form-check-input color-input color-bg-2"
                          type="radio"
                          name="theme-background"
                          id="switcher-background1"
                          checked={variable.bodyBg === '58, 0, 109'}
                          onClick={() => {
                            updateBackgroundColor('58, 0, 109', '72 ,14, 123', 'clicked')
                          }}
                        />
                      </Form.Check>
                      <Form.Check className="form-check switch-select me-3">
                        <Form.Check.Input
                          className="form-check-input color-input color-bg-3"
                          type="radio"
                          name="theme-background"
                          id="switcher-background2"
                          checked={variable.bodyBg === '0 ,59, 70'}
                          onClick={() => {
                            updateBackgroundColor('0 ,59, 70', '14, 73, 84', 'clicked')
                          }}
                        />
                      </Form.Check>
                      <Form.Check className="form-check switch-select me-3">
                        <Form.Check.Input
                          className="form-check-input color-input color-bg-4"
                          type="radio"
                          name="theme-background"
                          id="switcher-background3"
                          checked={variable.bodyBg === ' 65, 0, 0'}
                          onClick={() => {
                            updateBackgroundColor(' 65, 0, 0', '79 ,14, 14', 'clicked')
                          }}
                        />
                      </Form.Check>
                      <Form.Check className="form-check switch-select me-3">
                        <Form.Check.Input
                          className="form-check-input color-input color-bg-5"
                          type="radio"
                          name="theme-background"
                          id="switcher-background4"
                          checked={variable.bodyBg === '1 ,77, 46'}
                          onClick={() => {
                            updateBackgroundColor('1 ,77, 46', '15 ,91, 60', 'clicked')
                          }}
                        />
                      </Form.Check>
                      <Form.Check className="form-check switch-select ps-0 mt-1 tooltip-static-demo color-bg-transparent">
                        <div className="theme-container-background">
                          <SpkButton>Arrière-plan</SpkButton>
                        </div>
                        <div className="pickr-container-background">
                          <div className="pickr">
                            <SpkButton
                              Customclass="pcr-button btn-primary"
                              onClickfunc={ele => {
                                if (ele?.currentTarget.querySelector('input')) {
                                  ele?.currentTarget.querySelector('input')?.click()
                                }
                              }}
                            >
                              <ThemeBackgroundColor />
                            </SpkButton>
                          </div>
                        </div>
                      </Form.Check>
                    </div>
                  </div>
                  <div className="menu-image mb-3">
                    <p className="switcher-style-head">Image d&apos;arrière-plan du menu :</p>
                    <div className="d-flex flex-wrap align-items-center switcher-style">
                      <Form.Check className="form-check switch-select m-2">
                        <Form.Check.Input
                          className="form-check-input bgimage-input bg-img1"
                          type="radio"
                          name="menu-background"
                          id="switcher-bg-img"
                          checked={variable.bgImg === 'bgimg1'}
                          onClick={() => {
                            setBgImage(1)
                          }}
                        />
                      </Form.Check>
                      <Form.Check className="form-check switch-select m-2">
                        <Form.Check.Input
                          className="form-check-input bgimage-input bg-img2"
                          type="radio"
                          name="menu-background"
                          id="switcher-bg-img1"
                          checked={variable.bgImg === 'bgimg2'}
                          onClick={() => {
                            setBgImage(2)
                          }}
                        />
                      </Form.Check>
                      <Form.Check className="form-check switch-select m-2">
                        <Form.Check.Input
                          className="form-check-input bgimage-input bg-img3"
                          type="radio"
                          name="menu-background"
                          id="switcher-bg-img2"
                          checked={variable.bgImg === 'bgimg3'}
                          onClick={() => {
                            setBgImage(3)
                          }}
                        />
                      </Form.Check>
                      <Form.Check className="form-check switch-select m-2">
                        <Form.Check.Input
                          className="form-check-input bgimage-input bg-img4"
                          type="radio"
                          name="menu-background"
                          id="switcher-bg-img3"
                          checked={variable.bgImg === 'bgimg4'}
                          onClick={() => {
                            setBgImage(4)
                          }}
                        />
                      </Form.Check>
                      <Form.Check className="form-check switch-select m-2">
                        <Form.Check.Input
                          className="form-check-input bgimage-input bg-img5"
                          type="radio"
                          name="menu-background"
                          id="switcher-bg-img4"
                          checked={variable.bgImg === 'bgimg5'}
                          onClick={() => {
                            setBgImage(5)
                          }}
                        />
                      </Form.Check>
                    </div>
                  </div>
                </div>
              </TabPane>
              <div className="d-flex justify-content-md-between justify-content-start canvas-footer flex-wrap gap-3 ">
                <Link to="#!" id="reset-all" className="btn btn-danger w-100" onClick={Reset}>
                  Réinitialiser
                </Link>
              </div>
            </TabContent>
          </OffcanvasBody>
        </Offcanvas>
      </TabContainer>
    </Fragment>
  )
}

export default Switcher
