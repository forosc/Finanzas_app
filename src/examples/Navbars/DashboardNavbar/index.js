/**
=========================================================
* Material Dashboard 2 React - v2.2.0
=========================================================

* Product Page: https://www.creative-tim.com/product/material-dashboard-react
* Copyright 2023 Creative Tim (https://www.creative-tim.com)

Coded by www.creative-tim.com

 =========================================================

* The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.
*/

import { useState, useEffect, useMemo } from "react";
import { useLocation, Link } from "react-router-dom";
import PropTypes from "prop-types";

import AppBar from "@mui/material/AppBar";
import Toolbar from "@mui/material/Toolbar";
import IconButton from "@mui/material/IconButton";
import Menu from "@mui/material/Menu";
import Box from "@mui/material/Box";
import { useTheme } from "@mui/material/styles";
import EmailRounded from "@mui/icons-material/EmailRounded";
import ShoppingCartRounded from "@mui/icons-material/ShoppingCartRounded";

import MDBox from "components/MDBox";
import MDInput from "components/MDInput";
import Breadcrumbs from "examples/Breadcrumbs";
import NotificationItem from "examples/Items/NotificationItem";
import { navbar, navbarIconButton, navbarMobileMenu } from "examples/Navbars/DashboardNavbar/styles";
import {
  BinarooUserIcon,
  BinarooMenuIcon,
  BinarooMenuOpenIcon,
  BinarooSettingsIcon,
  BinarooNotificationsIcon,
} from "components/binaroo/icons";
import { getDisenoPagina } from "services/disenoService";
import { pickDisenoTexto } from "utils/disenoPick";
import {
  useMaterialUIController,
  setTransparentNavbar,
  setMiniSidenav,
  setOpenConfigurator,
} from "context";

const NAV_SLOTS = {
  usuario: "navbar.icon.usuario",
  menu: "navbar.icon.menu",
  menuOpen: "navbar.icon.menu_open",
  configuracion: "navbar.icon.configuracion",
  notificaciones: "navbar.icon.notificaciones",
};

const BINAROO_COMPONENTS = {
  "binaroo:user": BinarooUserIcon,
  "binaroo:cuenta": BinarooUserIcon,
  "binaroo:menu": BinarooMenuIcon,
  "binaroo:menu-open": BinarooMenuOpenIcon,
  "binaroo:settings": BinarooSettingsIcon,
  "binaroo:config": BinarooSettingsIcon,
  "binaroo:notifications": BinarooNotificationsIcon,
  "binaroo:bell": BinarooNotificationsIcon,
};

function pickResource(resources, slotKey) {
  if (!resources || !slotKey) return null;
  const lower = slotKey.toLowerCase();
  const key = Object.keys(resources).find((k) => k.toLowerCase() === lower);
  return key ? resources[key] : null;
}

function NavGlyph({ recurso, slotKey, DefaultIcon, iconColor }) {
  const raw = pickResource(recurso, slotKey);
  const url = raw?.urlMedia ?? raw?.url_media;
  if (url && String(url).trim()) {
    const u = String(url).trim();
    return (
      <Box
        component="img"
        src={u}
        alt=""
        sx={{ width: 28, height: 28, display: "block", objectFit: "contain" }}
      />
    );
  }
  const mat = String(raw?.iconoMaterial ?? raw?.icono_material ?? "")
    .trim()
    .toLowerCase();
  if (mat && BINAROO_COMPONENTS[mat]) {
    const Comp = BINAROO_COMPONENTS[mat];
    return <Comp sx={{ fontSize: "1.75rem", color: iconColor }} />;
  }
  return <DefaultIcon sx={{ fontSize: "1.75rem", color: iconColor }} />;
}

const navIconBtnSx = {
  p: 1,
  minWidth: 44,
  minHeight: 44,
  "&:hover": { bgcolor: "action.hover" },
};

function DashboardNavbar({ absolute, light, isMini }) {
  const theme = useTheme();
  const [navbarType, setNavbarType] = useState();
  const [controller, dispatch] = useMaterialUIController();
  const { miniSidenav, transparentNavbar, fixedNavbar, openConfigurator, darkMode } = controller;
  const [openMenu, setOpenMenu] = useState(false);
  const [globalDiseno, setGlobalDiseno] = useState(null);
  const route = useLocation().pathname.split("/").slice(1);

  const resources = useMemo(() => globalDiseno?.resources ?? globalDiseno?.Resources ?? null, [globalDiseno]);

  const searchFieldLabel = useMemo(
    () => pickDisenoTexto(resources, "navbar.search.label") || "Buscar…",
    [resources]
  );

  const navIconColor = useMemo(() => {
    const { white, text, grey } = theme.palette;
    const { rgba } = theme.functions;
    if (light || darkMode) return white.main;
    if (transparentNavbar && !light) {
      return darkMode ? rgba(text.main, 0.92) : grey[900];
    }
    return grey[800];
  }, [theme, light, darkMode, transparentNavbar]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await getDisenoPagina("global", { locale: "es", includeGlobal: false });
        if (!cancelled) setGlobalDiseno(data);
      } catch {
        if (!cancelled) setGlobalDiseno(null);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (fixedNavbar) {
      setNavbarType("sticky");
    } else {
      setNavbarType("static");
    }

    function handleTransparentNavbar() {
      setTransparentNavbar(dispatch, (fixedNavbar && window.scrollY === 0) || !fixedNavbar);
    }

    window.addEventListener("scroll", handleTransparentNavbar);
    handleTransparentNavbar();
    return () => window.removeEventListener("scroll", handleTransparentNavbar);
  }, [dispatch, fixedNavbar]);

  const handleMiniSidenav = () => setMiniSidenav(dispatch, !miniSidenav);
  const handleConfiguratorOpen = () => setOpenConfigurator(dispatch, !openConfigurator);
  const handleOpenMenu = (event) => setOpenMenu(event.currentTarget);
  const handleCloseMenu = () => setOpenMenu(false);

  const renderMenu = () => (
    <Menu
      anchorEl={openMenu}
      anchorReference={null}
      anchorOrigin={{
        vertical: "bottom",
        horizontal: "right",
      }}
      transformOrigin={{ vertical: "top", horizontal: "right" }}
      open={Boolean(openMenu)}
      onClose={handleCloseMenu}
      sx={{ mt: 2 }}
    >
      <NotificationItem
        icon={<EmailRounded sx={{ fontSize: "1.35rem", color: "info.main" }} />}
        title="Check new messages"
      />
      <NotificationItem
        icon={<BinarooNotificationsIcon sx={{ fontSize: "1.35rem", color: "warning.main" }} />}
        title="Manage Podcast sessions"
      />
      <NotificationItem
        icon={<ShoppingCartRounded sx={{ fontSize: "1.35rem", color: "success.main" }} />}
        title="Payment successfully completed"
      />
    </Menu>
  );

  return (
    <AppBar
      position={absolute ? "absolute" : navbarType}
      color="inherit"
      sx={(t) => navbar(t, { transparentNavbar, absolute, light, darkMode })}
    >
      <Toolbar
        disableGutters
        sx={{
          width: "100%",
          display: "flex",
          flexDirection: { xs: "column", md: "row" },
          alignItems: { xs: "stretch", md: "center" },
          justifyContent: "space-between",
          gap: { xs: 1.5, md: 2 },
          px: { xs: 1, sm: 2 },
          py: 1,
          minHeight: { md: 56 },
          flexWrap: "nowrap",
        }}
      >
        <MDBox
          color="inherit"
          flexShrink={0}
          minWidth={0}
          width={{ xs: "100%", md: "auto" }}
          display="flex"
          alignItems="center"
        >
          <Breadcrumbs icon="home" title={route[route.length - 1]} route={route} light={light} />
        </MDBox>

        {isMini ? null : (
          <MDBox
            display="flex"
            flexDirection={{ xs: "column", md: "row" }}
            alignItems={{ xs: "stretch", md: "center" }}
            justifyContent="flex-end"
            gap={{ xs: 1.5, md: 2 }}
            width={{ xs: "100%", md: "auto" }}
            flex={{ md: 1 }}
            minWidth={0}
          >
            <MDBox
              display="flex"
              flexDirection={{ xs: "column", md: "row" }}
              alignItems={{ xs: "stretch", md: "center" }}
              justifyContent="flex-end"
              gap={{ xs: 1, md: 1.5 }}
              flexShrink={0}
              minWidth={0}
              ml={{ md: "auto" }}
            >
              <MDBox
                display="flex"
                justifyContent={{ xs: "stretch", md: "flex-end" }}
                minWidth={0}
                width={{ xs: "100%", md: "auto" }}
                sx={{ maxWidth: { xs: "100%", md: 320 } }}
              >
                <MDInput label={searchFieldLabel} fullWidth sx={{ minWidth: 0 }} />
              </MDBox>

            <MDBox
              color={light ? "white" : "inherit"}
              display="flex"
              alignItems="center"
              justifyContent="flex-end"
              flexShrink={0}
              gap={0.5}
              width={{ xs: "100%", md: "auto" }}
            >
              <IconButton
                component={Link}
                to="/authentication/sign-in"
                sx={{ ...navbarIconButton, ...navIconBtnSx }}
                size="medium"
                disableRipple
                aria-label="Cuenta"
              >
                <NavGlyph
                  recurso={resources}
                  slotKey={NAV_SLOTS.usuario}
                  DefaultIcon={BinarooUserIcon}
                  iconColor={navIconColor}
                />
              </IconButton>
              <IconButton
                size="medium"
                disableRipple
                color="inherit"
                sx={{ ...navbarMobileMenu, ...navIconBtnSx }}
                onClick={handleMiniSidenav}
                aria-label={miniSidenav ? "Expandir menú" : "Menú"}
              >
                {miniSidenav ? (
                  <NavGlyph
                    recurso={resources}
                    slotKey={NAV_SLOTS.menuOpen}
                    DefaultIcon={BinarooMenuOpenIcon}
                    iconColor={navIconColor}
                  />
                ) : (
                  <NavGlyph
                    recurso={resources}
                    slotKey={NAV_SLOTS.menu}
                    DefaultIcon={BinarooMenuIcon}
                    iconColor={navIconColor}
                  />
                )}
              </IconButton>
              <IconButton
                size="medium"
                disableRipple
                color="inherit"
                sx={{ ...navbarIconButton, ...navIconBtnSx }}
                onClick={handleConfiguratorOpen}
                aria-label="Configuración"
              >
                <NavGlyph
                  recurso={resources}
                  slotKey={NAV_SLOTS.configuracion}
                  DefaultIcon={BinarooSettingsIcon}
                  iconColor={navIconColor}
                />
              </IconButton>
              <IconButton
                size="medium"
                disableRipple
                color="inherit"
                sx={{ ...navbarIconButton, ...navIconBtnSx }}
                aria-controls="notification-menu"
                aria-haspopup="true"
                onClick={handleOpenMenu}
                aria-label="Notificaciones"
              >
                <NavGlyph
                  recurso={resources}
                  slotKey={NAV_SLOTS.notificaciones}
                  DefaultIcon={BinarooNotificationsIcon}
                  iconColor={navIconColor}
                />
              </IconButton>
              {renderMenu()}
            </MDBox>
            </MDBox>
          </MDBox>
        )}
      </Toolbar>
    </AppBar>
  );
}

DashboardNavbar.defaultProps = {
  absolute: false,
  light: false,
  isMini: false,
};

DashboardNavbar.propTypes = {
  absolute: PropTypes.bool,
  light: PropTypes.bool,
  isMini: PropTypes.bool,
};

export default DashboardNavbar;
