import SvgIcon from "@mui/material/SvgIcon";

/** Iconos propios «Binaroo»: trazos limpios, `currentColor` para heredar color del tema (navbar, sidenav). */

export function BinarooUserIcon(props) {
  return (
    <SvgIcon {...props} viewBox="0 0 24 24" fontSize="inherit">
      <circle cx="12" cy="8" r="3.5" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
      <path
        d="M5 20.5c1.2-4.2 4.8-6 7-6s5.8 1.8 7 6"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </SvgIcon>
  );
}

export function BinarooMenuIcon(props) {
  return (
    <SvgIcon {...props} viewBox="0 0 24 24" fontSize="inherit">
      <path d="M5 7h14M5 12h14M5 17h14" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
    </SvgIcon>
  );
}

export function BinarooMenuOpenIcon(props) {
  return (
    <SvgIcon {...props} viewBox="0 0 24 24" fontSize="inherit">
      <path d="M5 7h10M5 12h14M5 17h10" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
      <path
        d="M17 7l3 5-3 5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </SvgIcon>
  );
}

export function BinarooSettingsIcon(props) {
  return (
    <SvgIcon {...props} viewBox="0 0 24 24" fontSize="inherit">
      <circle cx="12" cy="12" r="3" fill="none" stroke="currentColor" strokeWidth="1.75" />
      <path
        d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </SvgIcon>
  );
}

export function BinarooNotificationsIcon(props) {
  return (
    <SvgIcon {...props} viewBox="0 0 24 24" fontSize="inherit">
      <path
        d="M6 10a6 6 0 1 1 12 0c0 5 2 6 2 6H4s2-1 2-6"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M10 20h4" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
    </SvgIcon>
  );
}
