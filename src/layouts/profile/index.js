/**
=========================================================
* Material Dashboard 2 React - v2.2.0
=========================================================
*/

import { useCallback, useEffect, useState } from "react";

import Box from "@mui/material/Box";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Grid from "@mui/material/Grid";
import TextField from "@mui/material/TextField";
import MenuItem from "@mui/material/MenuItem";
import LinearProgress from "@mui/material/LinearProgress";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Switch from "@mui/material/Switch";
import Button from "@mui/material/Button";
import FormHelperText from "@mui/material/FormHelperText";

import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import MDAlert from "components/MDAlert";

import DashboardLayout from "examples/LayoutContainers/DashboardLayout";
import DashboardNavbar from "examples/Navbars/DashboardNavbar";
import Footer from "examples/Footer";

import { getRolFuncionesByRole, postConfigureRolFunciones } from "services/accessControlService";
import { getSystemRoles } from "services/systemConfigurationService";
import { useDisenoPagina } from "hooks/useDisenoPagina";
import { userFacingHttpMessage } from "utils/userFacingHttpMessage";
import { dataSurfaceSx } from "utils/dataSurfaceSx";
import { useMaterialUIController } from "context";

function normalizeAssignment(raw) {
  const o = raw && typeof raw === "object" ? raw : {};
  return {
    roleName: String(o.roleName ?? o.RoleName ?? ""),
    funcionId: Number(o.funcionId ?? o.FuncionId ?? 0),
    resourceKey: String(o.resourceKey ?? o.ResourceKey ?? ""),
    httpMethod: String(o.httpMethod ?? o.HttpMethod ?? ""),
    routePattern: String(o.routePattern ?? o.RoutePattern ?? ""),
    controllerName: String(o.controllerName ?? o.ControllerName ?? ""),
    actionName: String(o.actionName ?? o.ActionName ?? ""),
    canView: Boolean(o.canView ?? o.CanView ?? false),
  };
}

function Profile() {
  const [controller] = useMaterialUIController();
  const { darkMode } = controller;
  const { pick } = useDisenoPagina("perfil");
  const [roles, setRoles] = useState([]);
  const [rolesStatus, setRolesStatus] = useState("idle");
  const [rolesError, setRolesError] = useState("");

  const [selectedRole, setSelectedRole] = useState("");
  const [rows, setRows] = useState([]);
  const [assignStatus, setAssignStatus] = useState("idle");
  const [assignError, setAssignError] = useState("");

  const [saveSubmitting, setSaveSubmitting] = useState(false);
  const [saveMessage, setSaveMessage] = useState("");
  const [saveSeverity, setSaveSeverity] = useState("success");

  const loadRoles = useCallback(async () => {
    setRolesStatus("loading");
    setRolesError("");
    try {
      const list = await getSystemRoles();
      setRoles(list);
      setRolesStatus("success");
    } catch (e) {
      setRolesError(
        userFacingHttpMessage(e, {
          fallback: pick("error.roles_load", "No se pudieron cargar los roles."),
          unauthorized: pick("error.roles_unauthorized", "Debe iniciar sesión como administrador para gestionar roles."),
        })
      );
      setRoles([]);
      setRolesStatus("error");
    }
  }, []);

  useEffect(() => {
    loadRoles();
  }, [loadRoles]);

  const loadAssignments = useCallback(async (roleName) => {
    if (!roleName) {
      setRows([]);
      setAssignStatus("idle");
      return;
    }
    setAssignStatus("loading");
    setAssignError("");
    setSaveMessage("");
    try {
      const list = await getRolFuncionesByRole(roleName);
      setRows(list.map(normalizeAssignment));
      setAssignStatus("success");
    } catch (e) {
      setAssignError(
        userFacingHttpMessage(e, {
          fallback: pick("error.assign_load", "No se pudieron cargar las asignaciones."),
          unauthorized: pick(
            "error.assign_unauthorized",
            "No tiene permiso para ver la configuración de este rol. Inicie sesión con otra cuenta."
          ),
        })
      );
      setRows([]);
      setAssignStatus("error");
    }
  }, []);

  useEffect(() => {
    loadAssignments(selectedRole);
  }, [selectedRole, loadAssignments]);

  const handleToggle = (funcionId) => {
    setRows((prev) =>
      prev.map((r) => (r.funcionId === funcionId ? { ...r, canView: !r.canView } : r))
    );
  };

  const persistPermissions = async () => {
    if (!selectedRole) return;
    setSaveSubmitting(true);
    setSaveMessage("");
    try {
      await postConfigureRolFunciones({
        roleName: selectedRole,
        items: rows.map((r) => ({ funcionId: r.funcionId, canView: r.canView })),
      });
      setSaveSeverity("success");
      setSaveMessage(pick("success.save", "Permisos del rol actualizados correctamente."));
      await loadAssignments(selectedRole);
    } catch (e) {
      setSaveSeverity("error");
      const msg =
        e?.response?.data?.message ||
        (typeof e?.response?.data === "string" ? e.response.data : null) ||
        e?.message ||
        pick("error.save_generic", "No se pudo guardar.");
      setSaveMessage(String(msg));
    } finally {
      setSaveSubmitting(false);
    }
  };

  const handleFormSubmit = async (event) => {
    event.preventDefault();
    await persistPermissions();
  };

  const rolesDisabled = rolesStatus !== "success" || roles.length === 0;
  const canSave = Boolean(selectedRole) && !saveSubmitting && assignStatus !== "loading";

  return (
    <DashboardLayout>
      <DashboardNavbar />
      <MDBox mb={2} />
      <Card>
        <CardContent sx={{ py: 3, px: 3 }}>
          <MDTypography variant="h5" fontWeight="medium" gutterBottom>
            {pick("page.title", "Configuración de usuario — roles y funciones")}
          </MDTypography>
          <MDTypography variant="body2" color="text" mb={3}>
            {pick(
              "page.intro",
              "Elija un rol del sistema y marque qué acciones puede realizar en la aplicación. Guarde los cambios cuando termine."
            )}
          </MDTypography>

          {rolesStatus === "loading" && <LinearProgress sx={{ mb: 2 }} />}
          {rolesError ? (
            <MDAlert color="warning" dismissible={false}>
              {rolesError}
            </MDAlert>
          ) : null}

          <form
            id="profile-roles-form"
            noValidate
            onSubmit={handleFormSubmit}
            aria-labelledby="profile-roles-form-title"
          >
            <Box
              sx={(theme) => ({
                ...dataSurfaceSx(darkMode)(theme),
                mt: 2,
                p: 2,
                minWidth: 0,
              })}
            >
            <MDTypography id="profile-roles-form-title" variant="subtitle2" fontWeight="medium" sx={{ mb: 2 }}>
              {pick("section.rol_guardado", "Rol y guardado")}
            </MDTypography>

            <Grid container spacing={2} alignItems="flex-end">
              <Grid item xs={12} md={7} lg={6}>
                <MDTypography
                  component="label"
                  variant="button"
                  fontWeight="medium"
                  color="text"
                  htmlFor="profile-role"
                  sx={{ display: "block", mb: 0.75 }}
                >
                  {pick("label.rol", "Rol")}
                </MDTypography>
                <TextField
                  id="profile-role"
                  name="roleName"
                  select
                  fullWidth
                  variant="outlined"
                  hiddenLabel
                  value={selectedRole}
                  onChange={(e) => setSelectedRole(e.target.value)}
                  disabled={rolesDisabled}
                  inputProps={{ "aria-label": pick("label.rol", "Rol"), "aria-required": "true" }}
                  SelectProps={{
                    displayEmpty: true,
                    renderValue: (v) =>
                      v ? (
                        v
                      ) : (
                        <MDTypography component="span" variant="body2" color="text" sx={{ opacity: 0.65 }}>
                          {pick("placeholder.rol", "Seleccionar rol…")}
                        </MDTypography>
                      ),
                  }}
                >
                  <MenuItem value="">
                    <em>{pick("placeholder.rol", "Seleccionar rol…")}</em>
                  </MenuItem>
                  {roles.map((r) => {
                    const name = String(r.name ?? r.Name ?? "");
                    return (
                      <MenuItem key={String(r.id ?? r.Id)} value={name}>
                        {name}
                      </MenuItem>
                    );
                  })}
                </TextField>
              </Grid>
              <Grid item xs={12} md="auto" sx={{ display: "flex", alignItems: "center" }}>
                <Button type="submit" variant="contained" color="info" disabled={!canSave}>
                  {saveSubmitting ? pick("btn.saving", "Guardando…") : pick("btn.save", "Guardar permisos")}
                </Button>
              </Grid>
            </Grid>

            {assignStatus === "loading" && selectedRole ? <LinearProgress sx={{ mt: 2 }} /> : null}
            {assignError ? (
              <MDBox mt={2}>
                <MDAlert color="error" dismissible={false}>
                  {assignError}
                </MDAlert>
              </MDBox>
            ) : null}

            {saveMessage ? (
              <MDBox mt={2} role="status">
                <MDAlert color={saveSeverity === "error" ? "error" : "success"} dismissible={false}>
                  {saveMessage}
                </MDAlert>
              </MDBox>
            ) : null}

            {selectedRole && assignStatus === "success" && rows.length === 0 ? (
              <MDBox mt={2}>
                <FormHelperText component="p" sx={{ mx: 0 }}>
                  {pick("empty.no_permisos", "No hay permisos configurados para este rol todavía.")}
                </FormHelperText>
              </MDBox>
            ) : null}

            {selectedRole && rows.length > 0 ? (
              <MDBox
                component="fieldset"
                sx={{ border: "none", m: 0, p: 0, mt: 3, minWidth: 0 }}
                disabled={assignStatus === "loading"}
              >
                <MDTypography component="legend" variant="subtitle2" fontWeight="medium" sx={{ mb: 1 }}>
                  {pick("section.permisos", "Permisos por función")}
                </MDTypography>
                <TableContainer sx={{ width: "100%", maxWidth: "100%", maxHeight: 520 }}>
                  <Table size="small" stickyHeader sx={{ width: "100%", tableLayout: "fixed" }}>
                    <TableHead>
                      <TableRow>
                        <TableCell>{pick("table.col_ver", "Ver")}</TableCell>
                        <TableCell>{pick("table.col_recurso", "Recurso")}</TableCell>
                        <TableCell>{pick("table.col_metodo", "Método")}</TableCell>
                        <TableCell>{pick("table.col_ruta", "Ruta")}</TableCell>
                        <TableCell>{pick("table.col_controlador", "Controlador")}</TableCell>
                        <TableCell>{pick("table.col_accion", "Acción")}</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {rows.map((r) => (
                        <TableRow key={r.funcionId}>
                          <TableCell padding="checkbox">
                            <Switch
                              checked={r.canView}
                              onChange={() => handleToggle(r.funcionId)}
                              inputProps={{ "aria-label": `Permitir ${r.resourceKey}` }}
                            />
                          </TableCell>
                          <TableCell sx={{ maxWidth: 200, wordBreak: "break-all" }}>{r.resourceKey}</TableCell>
                          <TableCell>{r.httpMethod}</TableCell>
                          <TableCell sx={{ maxWidth: 280, wordBreak: "break-all" }}>{r.routePattern}</TableCell>
                          <TableCell>{r.controllerName}</TableCell>
                          <TableCell>{r.actionName}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              </MDBox>
            ) : null}
            </Box>
          </form>
        </CardContent>
      </Card>
      <MDBox mt={3} />
      <Footer />
    </DashboardLayout>
  );
}

export default Profile;
