import ConsultaEndpointPage from "layouts/consultas/components/ConsultaEndpointPage";
import { getAltasSuspencionesBase } from "services/consultasBaseService";

function AltasSuspencionesBaseConsultaPage() {
  return (
    <ConsultaEndpointPage
      title="Consulta Altas Suspenciones Base"
      endpointPath="/api/consultasBase/altassuspenciones-base"
      description="Consulta base de altas y suspenciones con filtros de producto y velocidad."
      fetcher={getAltasSuspencionesBase}
      fields={[
        { name: "contratos", label: "contratos (CSV)", type: "text" },
        { name: "idproducto", label: "idproducto", type: "number" },
        { name: "tiposervicio", label: "tiposervicio", type: "text" },
        { name: "ciclo", label: "ciclo", type: "number" },
        { name: "plancomercial", label: "plancomercial", type: "text" },
        { name: "velocidad", label: "velocidad", type: "text" },
        { name: "periodoInicio", label: "periodoInicio", type: "number", placeholder: "YYYYMM" },
        { name: "periodoFin", label: "periodoFin", type: "number", placeholder: "YYYYMM" },
      ]}
    />
  );
}

export default AltasSuspencionesBaseConsultaPage;
