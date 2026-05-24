import { useCallback, useEffect, useState } from "react";

import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import IconButton from "@mui/material/IconButton";
import CloseRounded from "@mui/icons-material/CloseRounded";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import TextField from "@mui/material/TextField";
import Tooltip from "@mui/material/Tooltip";
import EditOutlined from "@mui/icons-material/EditOutlined";
import DeleteOutlineRounded from "@mui/icons-material/DeleteOutlineRounded";
import LinearProgress from "@mui/material/LinearProgress";

import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import MDAlert from "components/MDAlert";
import MDButton from "components/MDButton";

import {
  deleteDataLoadRuta,
  getDataLoadRuta,
  getDataLoadRutas,
  postDataLoadRuta,
  putDataLoadRuta,
} from "services/dataLoadService";
import { userFacingHttpMessage } from "utils/userFacingHttpMessage";

function formatEjecutado(iso) {
  if (!iso) return "—";
  try {
    return new Date(iso).toLocaleString("es", { dateStyle: "short", timeStyle: "short" });
  } catch {
    return iso;
  }
}

const emptyForm = () => ({
  ruta: "",
  sourceFolderRequested: "",
  ejecutadoEnUtc: null,
});

function DataLoadRutasDialog({ open, onClose, pick, onRutasChanged }) {
  const [rutas, setRutas] = useState([]);
  const [listStatus, setListStatus] = useState("idle");
  const [listError, setListError] = useState("");
  const [view, setView] = useState("grid");
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [formStatus, setFormStatus] = useState("idle");
  const [formError, setFormError] = useState("");

  const loadRutas = useCallback(async () => {
    setListStatus("loading");
    setListError("");
    try {
      const list = await getDataLoadRutas();
      setRutas(list);
      setListStatus("success");
    } catch (e) {
      setListError(
        userFacingHttpMessage(e, {
          fallback: pick("dataload.error.list_rutas", "No se pudieron cargar las rutas."),
          unauthorized: pick("dataload.error.list_unauthorized", "No tiene permiso para ver las rutas de carga."),
        })
      );
      setRutas([]);
      setListStatus("error");
    }
  }, [pick]);

  useEffect(() => {
    if (open) {
      loadRutas();
      setView("grid");
      setEditingId(null);
      setForm(emptyForm());
      setFormError("");
    }
  }, [open, loadRutas]);

  const handleClose = () => {
    if (formStatus === "submitting") return;
    onClose();
  };

  const openCreate = () => {
    setEditingId(null);
    setForm(emptyForm());
    setFormError("");
    setView("form");
  };

  const openEdit = async (id) => {
    setFormError("");
    setFormStatus("loading");
    setView("form");
    setEditingId(id);
    try {
      const r = await getDataLoadRuta(id);
      setForm({
        ruta: r.ruta,
        sourceFolderRequested: r.sourceFolderRequested ?? "",
        ejecutadoEnUtc: r.ejecutadoEnUtc,
      });
      setFormStatus("idle");
    } catch (e) {
      setFormError(
        userFacingHttpMessage(e, {
          fallback: pick("dataload.error.load_ruta", "No se pudo cargar la ruta."),
        })
      );
      setView("grid");
      setFormStatus("idle");
    }
  };

  const handleDelete = async (id, labelRuta) => {
    if (
      !window.confirm(
        pick("dataload.confirm.delete_ruta", "¿Eliminar la ruta «{nombre}»?").replace(
          "{nombre}",
          labelRuta || String(id)
        )
      )
    ) {
      return;
    }
    try {
      await deleteDataLoadRuta(id);
      await loadRutas();
      onRutasChanged?.();
    } catch (e) {
      setListError(
        userFacingHttpMessage(e, {
          fallback: pick("dataload.error.delete_ruta", "No se pudo eliminar la ruta."),
        })
      );
    }
  };

  const submitForm = async () => {
    if (!form.ruta.trim()) {
      setFormError(pick("dataload.validation.ruta", "El campo Ruta es obligatorio."));
      return;
    }
    setFormStatus("submitting");
    setFormError("");
    try {
      const payload = {
        ruta: form.ruta,
        sourceFolderRequested: form.sourceFolderRequested || null,
      };
      if (editingId != null) {
        await putDataLoadRuta(editingId, payload);
      } else {
        await postDataLoadRuta(payload);
      }
      await loadRutas();
      onRutasChanged?.();
      setView("grid");
      setEditingId(null);
      setForm(emptyForm());
    } catch (e) {
      setFormError(
        userFacingHttpMessage(e, {
          fallback: pick("dataload.error.save_ruta", "No se pudo guardar la ruta."),
        })
      );
    } finally {
      setFormStatus("idle");
    }
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="md" fullWidth scroll="paper">
      <DialogTitle
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          pr: 1,
        }}
      >
        <MDTypography variant="h5" fontWeight="medium">
          {pick("dataload.dialog.title", "Rutas de carga")}
        </MDTypography>
        <IconButton aria-label={pick("dataload.dialog.cerrar", "Cerrar")} onClick={handleClose} size="small">
          <CloseRounded />
        </IconButton>
      </DialogTitle>
      <DialogContent dividers sx={{ pt: 2 }}>
        {listStatus === "loading" && view === "grid" ? <LinearProgress sx={{ mb: 2 }} /> : null}
        {listError && view === "grid" ? (
          <MDBox mb={2}>
            <MDAlert color="error" dismissible={false}>
              {listError}
            </MDAlert>
          </MDBox>
        ) : null}

        {view === "grid" ? (
          <>
            <MDBox display="flex" justifyContent="flex-end" mb={2}>
              <MDButton color="info" variant="gradient" size="small" onClick={openCreate}>
                {pick("dataload.btn.nueva_ruta", "Nueva ruta")}
              </MDButton>
            </MDBox>
            <TableContainer sx={{ maxHeight: 360 }}>
              <Table size="small" stickyHeader>
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 600 }}>{pick("dataload.col.id", "Id")}</TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>{pick("dataload.col.ruta", "Ruta")}</TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>
                      {pick("dataload.col.carpeta_solicitada", "Carpeta solicitada")}
                    </TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>
                      {pick("dataload.col.ejecutado", "Ejecutado (UTC)")}
                    </TableCell>
                    <TableCell align="right" sx={{ fontWeight: 600 }}>
                      {pick("dataload.col.acciones", "Acciones")}
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {listStatus === "success" && rutas.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5}>
                        <MDTypography variant="body2" color="text">
                          {pick("dataload.empty.rutas", "No hay rutas registradas.")}
                        </MDTypography>
                      </TableCell>
                    </TableRow>
                  ) : (
                    rutas.map((r) => (
                      <TableRow key={r.id} hover>
                        <TableCell>{r.id}</TableCell>
                        <TableCell sx={{ maxWidth: 200, wordBreak: "break-word" }}>{r.ruta || "—"}</TableCell>
                        <TableCell sx={{ maxWidth: 200, wordBreak: "break-all" }}>
                          {r.sourceFolderRequested || "—"}
                        </TableCell>
                        <TableCell sx={{ whiteSpace: "nowrap" }}>{formatEjecutado(r.ejecutadoEnUtc)}</TableCell>
                        <TableCell align="right">
                          <Tooltip title={pick("dataload.tooltip.editar", "Editar")}>
                            <IconButton size="small" color="info" onClick={() => openEdit(r.id)} aria-label="Editar">
                              <EditOutlined fontSize="small" />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title={pick("dataload.tooltip.eliminar", "Eliminar")}>
                            <IconButton
                              size="small"
                              color="error"
                              onClick={() => handleDelete(r.id, r.ruta)}
                              aria-label="Eliminar"
                            >
                              <DeleteOutlineRounded fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </>
        ) : (
          <>
            {formStatus === "loading" ? <LinearProgress sx={{ mb: 2 }} /> : null}
            {formError ? (
              <MDBox mb={2}>
                <MDAlert color="error" dismissible={false}>
                  {formError}
                </MDAlert>
              </MDBox>
            ) : null}
            <MDTypography variant="subtitle2" fontWeight="medium" mb={2}>
              {editingId != null
                ? pick("dataload.form.editar", "Editar ruta")
                : pick("dataload.form.nueva", "Nueva ruta")}
            </MDTypography>
            {editingId != null && form.ejecutadoEnUtc ? (
              <MDTypography variant="caption" color="text" display="block" mb={2}>
                {pick("dataload.field.ultima_ejecucion", "Última ejecución:")}{" "}
                {formatEjecutado(form.ejecutadoEnUtc)}
              </MDTypography>
            ) : null}
            <MDBox component="label" display="block" mb={0.75}>
              <MDTypography variant="button" fontWeight="medium" color="text" component="span">
                {pick("dataload.field.ruta", "Ruta")}
              </MDTypography>
            </MDBox>
            <TextField
              fullWidth
              size="small"
              margin="dense"
              value={form.ruta}
              onChange={(e) => setForm((f) => ({ ...f, ruta: e.target.value }))}
              placeholder={pick("dataload.placeholder.ruta_valor", "Identificador o ruta lógica")}
              sx={{ mb: 2 }}
              disabled={formStatus === "submitting" || formStatus === "loading"}
            />
            <MDBox component="label" display="block" mb={0.75}>
              <MDTypography variant="button" fontWeight="medium" color="text" component="span">
                {pick("dataload.field.source_folder", "Carpeta de origen solicitada")}
              </MDTypography>
            </MDBox>
            <TextField
              fullWidth
              size="small"
              margin="dense"
              value={form.sourceFolderRequested}
              onChange={(e) => setForm((f) => ({ ...f, sourceFolderRequested: e.target.value }))}
              placeholder={pick("dataload.placeholder.source_folder", "Opcional — ruta de carpeta en el servidor")}
              sx={{ mb: 2 }}
              disabled={formStatus === "submitting" || formStatus === "loading"}
            />
          </>
        )}
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 2 }}>
        {view === "form" ? (
          <>
            <MDButton color="dark" variant="outlined" onClick={() => setView("grid")} disabled={formStatus === "submitting"}>
              {pick("dataload.btn.volver", "Volver")}
            </MDButton>
            <MDButton color="info" variant="gradient" onClick={submitForm} disabled={formStatus === "submitting"}>
              {formStatus === "submitting"
                ? pick("dataload.btn.guardando", "Guardando…")
                : pick("dataload.btn.guardar", "Guardar")}
            </MDButton>
          </>
        ) : (
          <MDButton color="dark" variant="outlined" onClick={handleClose}>
            {pick("dataload.btn.cerrar", "Cerrar")}
          </MDButton>
        )}
      </DialogActions>
    </Dialog>
  );
}

export default DataLoadRutasDialog;
