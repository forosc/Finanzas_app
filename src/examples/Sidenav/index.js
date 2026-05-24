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

import { Fragment, useEffect, useMemo, useState } from "react";

// react-router-dom components
import { useLocation, NavLink } from "react-router-dom";

// prop-types is a library for typechecking of props.
import PropTypes from "prop-types";

// @mui material components
import List from "@mui/material/List";
import Divider from "@mui/material/Divider";
import Collapse from "@mui/material/Collapse";
import Link from "@mui/material/Link";
import CloseRounded from "@mui/icons-material/CloseRounded";
import ExpandMoreRounded from "@mui/icons-material/ExpandMoreRounded";
import ExpandLessRounded from "@mui/icons-material/ExpandLessRounded";
import FiberManualRecordRounded from "@mui/icons-material/FiberManualRecordRounded";

// Material Dashboard 2 React components
import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import MDButton from "components/MDButton";

// Material Dashboard 2 React example components
import SidenavCollapse from "examples/Sidenav/SidenavCollapse";

// Custom styles for the Sidenav
import SidenavRoot from "examples/Sidenav/SidenavRoot";
import sidenavLogoLabel from "examples/Sidenav/styles/sidenav";

// Material Dashboard 2 React context
import {
  useMaterialUIController,
  setMiniSidenav,
  setTransparentSidenav,
  setWhiteSidenav,
} from "context";

function Sidenav({ color, brand, brandName, routes, ...rest }) {
  const [controller, dispatch] = useMaterialUIController();
  const { miniSidenav, transparentSidenav, whiteSidenav, darkMode, sidenavColor } = controller;
  const location = useLocation();
  const [openSections, setOpenSections] = useState({});

  const isRouteActive = (route) => route && location.pathname === route;

  const hasActiveChild = (items) =>
    Array.isArray(items) &&
    items.some((item) => {
      if (isRouteActive(item.route)) return true;
      if (item.collapse) return hasActiveChild(item.collapse);
      return false;
    });

  const activeSectionByPath = useMemo(() => {
    const acc = {};
    routes.forEach((item) => {
      if (item?.key && item?.collapse) {
        acc[item.key] = hasActiveChild(item.collapse);
      }
    });
    return acc;
  }, [location.pathname, routes]);

  let textColor = "white";

  if (transparentSidenav || (whiteSidenav && !darkMode)) {
    textColor = "dark";
  } else if (whiteSidenav && darkMode) {
    textColor = "inherit";
  }

  const closeSidenav = () => setMiniSidenav(dispatch, true);

  useEffect(() => {
    // A function that sets the mini state of the sidenav.
    function handleMiniSidenav() {
      setMiniSidenav(dispatch, window.innerWidth < 1200);
      setTransparentSidenav(dispatch, window.innerWidth < 1200 ? false : transparentSidenav);
      setWhiteSidenav(dispatch, window.innerWidth < 1200 ? false : whiteSidenav);
    }

    /** 
     The event listener that's calling the handleMiniSidenav function when resizing the window.
    */
    window.addEventListener("resize", handleMiniSidenav);

    // Call the handleMiniSidenav function to set the state with the initial value.
    handleMiniSidenav();

    // Remove event listener on cleanup
    return () => window.removeEventListener("resize", handleMiniSidenav);
  }, [dispatch, location]);

  useEffect(() => {
    setOpenSections((prev) => ({ ...activeSectionByPath, ...prev }));
  }, [activeSectionByPath]);

  // Render all the routes from the routes.js (All the visible items on the Sidenav)
  const renderRoutes = (items, nested = false) =>
    items.map(({ type, name, icon, title, noCollapse, key, href, route, collapse }) => {
    let returnValue;
    const itemType = type ?? "collapse";
    const active = isRouteActive(route);
    const nestedIcon = icon ?? <FiberManualRecordRounded sx={{ fontSize: 8, ml: nested ? 0.75 : 0 }} />;

    if (itemType === "collapse" && Array.isArray(collapse) && collapse.length > 0) {
      const isOpen = openSections[key] ?? hasActiveChild(collapse);

      return (
        <Fragment key={key}>
          <MDBox
            onClick={() => setOpenSections((prev) => ({ ...prev, [key]: !isOpen }))}
            sx={{ cursor: "pointer", position: "relative" }}
          >
            <SidenavCollapse name={name} icon={nestedIcon} active={isOpen || hasActiveChild(collapse)} />
            <MDBox position="absolute" right={18} top={12} color={textColor} sx={{ display: "inline-flex" }}>
              {isOpen ? <ExpandLessRounded fontSize="small" /> : <ExpandMoreRounded fontSize="small" />}
            </MDBox>
          </MDBox>

          <Collapse in={isOpen} timeout="auto" unmountOnExit>
            <MDBox ml={nested ? 2 : 1.25}>
              <List component="div" disablePadding>
                {renderRoutes(collapse, true)}
              </List>
            </MDBox>
          </Collapse>
        </Fragment>
      );
    }

    if (itemType === "collapse") {
      returnValue = href ? (
        <Link
          href={href}
          key={key}
          target="_blank"
          rel="noreferrer"
          sx={{ textDecoration: "none" }}
        >
          <SidenavCollapse
            name={name}
            icon={nestedIcon}
            active={active}
            noCollapse={noCollapse}
          />
        </Link>
      ) : (
        <NavLink key={key} to={route}>
          <SidenavCollapse name={name} icon={nestedIcon} active={active} />
        </NavLink>
      );
    } else if (itemType === "title") {
      returnValue = (
        <MDTypography
          key={key}
          color={textColor}
          display="block"
          variant="caption"
          fontWeight="bold"
          textTransform="uppercase"
          pl={3}
          mt={2}
          mb={1}
          ml={1}
        >
          {title}
        </MDTypography>
      );
    } else if (itemType === "divider") {
      returnValue = (
        <Divider
          key={key}
          light={
            (!darkMode && !whiteSidenav && !transparentSidenav) ||
            (darkMode && !transparentSidenav && whiteSidenav)
          }
        />
      );
    }

    return returnValue;
  });

  return (
    <SidenavRoot
      {...rest}
      variant="permanent"
      ownerState={{ transparentSidenav, whiteSidenav, miniSidenav, darkMode }}
    >
      <MDBox pt={3} pb={1} px={4} textAlign="center">
        <MDBox
          display={{ xs: "block", xl: "none" }}
          position="absolute"
          top={0}
          right={0}
          p={1.625}
          onClick={closeSidenav}
          sx={{ cursor: "pointer" }}
        >
          <MDTypography variant="h6" color="secondary" component="span" sx={{ display: "inline-flex" }}>
            <CloseRounded sx={{ fontWeight: "bold" }} fontSize="medium" />
          </MDTypography>
        </MDBox>
        <MDBox component={NavLink} to="/" display="flex" alignItems="center" gap={1} sx={{ minWidth: 0 }}>
          {brand && (
            <MDBox
              component="img"
              src={brand}
              alt=""
              width="2rem"
              height="2rem"
              sx={{ flexShrink: 0, objectFit: "contain" }}
            />
          )}
          <MDBox
            width={!brandName && "100%"}
            sx={(theme) => sidenavLogoLabel(theme, { miniSidenav })}
          >
            <MDTypography component="h6" variant="button" fontWeight="medium" color={textColor}>
              {brandName}
            </MDTypography>
          </MDBox>
        </MDBox>
      </MDBox>
      <Divider
        light={
          (!darkMode && !whiteSidenav && !transparentSidenav) ||
          (darkMode && !transparentSidenav && whiteSidenav)
        }
      />
      <List>{renderRoutes(routes)}</List>
    </SidenavRoot>
  );
}

// Setting default values for the props of Sidenav
Sidenav.defaultProps = {
  color: "info",
  brand: "",
};

// Typechecking props for the Sidenav
Sidenav.propTypes = {
  color: PropTypes.oneOf(["primary", "secondary", "info", "success", "warning", "error", "dark"]),
  brand: PropTypes.string,
  brandName: PropTypes.string.isRequired,
  routes: PropTypes.arrayOf(PropTypes.object).isRequired,
};

export default Sidenav;
