/**
=========================================================
* Material Dashboard 2 React - v2.2.0
=========================================================
*/

import PropTypes from "prop-types";
import { Link } from "react-router-dom";

import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";

function DefaultNavbarLink({ icon, name, route, light }) {
  return (
    <MDBox
      component={Link}
      to={route}
      mx={1}
      p={1}
      display="flex"
      alignItems="center"
      gap={0.5}
      sx={{ cursor: "pointer", userSelect: "none" }}
    >
      <MDBox component="span" sx={{ display: "inline-flex", alignItems: "center", lineHeight: 0 }}>
        {icon}
      </MDBox>
      <MDTypography
        variant="button"
        fontWeight="regular"
        color={light ? "white" : "dark"}
        textTransform="capitalize"
        sx={{ lineHeight: 1.2 }}
      >
        {name}
      </MDTypography>
    </MDBox>
  );
}

DefaultNavbarLink.defaultProps = {
  light: false,
};

DefaultNavbarLink.propTypes = {
  icon: PropTypes.node.isRequired,
  name: PropTypes.string.isRequired,
  route: PropTypes.string.isRequired,
  light: PropTypes.bool,
};

export default DefaultNavbarLink;
