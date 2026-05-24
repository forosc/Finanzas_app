/**
 * Estilos para bloques de datos (tablas + filtros/formularios): contraste opuesto al canvas del dashboard.
 * En tema oscuro: panel claro. En tema claro: panel ligeramente más oscuro que la card.
 *
 * @param {boolean} darkMode - `useMaterialUIController()[0].darkMode`
 * @returns {(theme: import("@mui/material/styles").Theme) => Record<string, unknown>}
 */
export function dataSurfaceSx(darkMode) {
  return (theme) => {
    const r = theme.shape?.borderRadius ?? 1;

    if (!darkMode) {
      return {
        bgcolor: theme.palette.grey[100],
        color: theme.palette.text.primary,
        borderRadius: r,
        border: `1px solid ${theme.palette.divider}`,
        "& .MuiTableCell-head": {
          bgcolor: theme.palette.grey[200],
          fontWeight: 600,
        },
        "& .MuiTableRow:hover .MuiTableCell-body": {
          bgcolor: theme.palette.action.hover,
        },
      };
    }

    const fg = theme.palette.grey[900];
    const fgSoft = theme.palette.grey[800];
    const line = theme.palette.grey[300];
    const headBg = theme.palette.grey[200];
    const lineStrong = theme.palette.grey[400];

    return {
      bgcolor: theme.palette.common.white,
      color: fg,
      borderRadius: r,
      border: `1px solid ${line}`,
      "& .MuiTableCell-head": {
        bgcolor: headBg,
        color: fg,
        fontWeight: 600,
        borderBottom: `1px solid ${lineStrong}`,
      },
      "& .MuiTableCell-body": {
        color: fg,
        borderColor: line,
      },
      "& .MuiTableRow:hover .MuiTableCell-body": {
        bgcolor: theme.palette.grey[50],
      },
      "& .MuiTableCell-root .MuiTypography-root": {
        color: fg,
      },
      "& label.MuiTypography-root, & legend.MuiTypography-root": {
        color: fgSoft,
      },
      "& .MuiTypography-subtitle2": {
        color: fg,
      },
      "& .MuiTypography-caption": {
        color: fgSoft,
      },
      "& .MuiOutlinedInput-root": {
        bgcolor: theme.palette.common.white,
      },
      "& .MuiOutlinedInput-input, & .MuiSelect-select": {
        color: fg,
      },
      "& .MuiOutlinedInput-notchedOutline": {
        borderColor: lineStrong,
      },
      "& .MuiOutlinedInput-root:hover .MuiOutlinedInput-notchedOutline": {
        borderColor: theme.palette.grey[600],
      },
      "& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline": {
        borderColor: theme.palette.primary.main,
      },
      "& .MuiSelect-icon": {
        color: fgSoft,
      },
      "& .MuiFormControlLabel-label": {
        color: fgSoft,
      },
      "& .MuiFormHelperText-root": {
        color: fgSoft,
      },
      "& .MuiCheckbox-root": {
        color: theme.palette.grey[600],
      },
      "& .MuiCheckbox-root.Mui-checked": {
        color: theme.palette.primary.main,
      },
      "& .MuiSwitch-track": {
        backgroundColor: theme.palette.grey[400],
      },
      "& .MuiSwitch-switchBase.Mui-checked": {
        color: theme.palette.primary.main,
      },
      "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track": {
        backgroundColor: theme.palette.primary.main,
        opacity: 0.55,
      },
      "& .MuiTablePagination-root": { color: fg },
      "& .MuiTablePagination-selectIcon": { color: fgSoft },
      "& .MuiTablePagination-actions .MuiIconButton-root": {
        color: fgSoft,
      },
      "& .MuiAutocomplete-popupIndicator, & .MuiAutocomplete-clearIndicator": {
        color: fgSoft,
      },
      "& .MuiInputLabel-root": { color: fgSoft },
      "& .MuiInputLabel-root.Mui-focused": { color: theme.palette.primary.main },
    };
  };
}
