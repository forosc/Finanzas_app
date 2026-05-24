import ConsultaEndpointPage from "layouts/consultas/components/ConsultaEndpointPage";
import { getAltasSuspenciones } from "services/consultasBaseService";

function AltasSuspencionesConsultaPage() {
  return (
    <ConsultaEndpointPage
      title="Consulta Altas Suspenciones"
      endpointPath="/api/consultasBase/altassuspenciones"
      description="Consulta de altas y suspenciones con filtros comerciales y periodo contable."
      fetcher={getAltasSuspenciones}
      fields={[
        { name: "contratos", label: "contratos (CSV)", type: "text" },
        { name: "tiposervicio", label: "tiposervicio", type: "text" },
        { name: "ciclo", label: "ciclo", type: "number" },
        { name: "plancomercial", label: "plancomercial", type: "text" },
        { name: "periodoInicio", label: "periodoInicio", type: "number", placeholder: "YYYYMM" },
        { name: "periodoFin", label: "periodoFin", type: "number", placeholder: "YYYYMM" },
      ]}
    />
  );
}

export default AltasSuspencionesConsultaPage;
