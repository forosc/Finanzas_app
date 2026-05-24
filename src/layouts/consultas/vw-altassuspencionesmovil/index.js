import ConsultaEndpointPage from "layouts/consultas/components/ConsultaEndpointPage";
import { getAltasSuspencionesMovil } from "services/consultasBaseService";

function VwAltasSuspencionesMovilConsultaPage() {
  return (
    <ConsultaEndpointPage
      title="Consulta VW Altas Suspenciones Movil"
      endpointPath="/api/consultasBase/vw-altassuspencionesmovil"
      description="Consulta movil con filtros por cliente, telefono, plan y periodo."
      fetcher={getAltasSuspencionesMovil}
      fields={[
        { name: "codClie", label: "codClie", type: "number" },
        { name: "telefono", label: "telefono", type: "text" },
        { name: "tipo", label: "tipo", type: "text" },
        { name: "planes", label: "planes", type: "text" },
        { name: "ciclo", label: "ciclo", type: "number" },
        { name: "sncode", label: "sncode", type: "number" },
        { name: "periodoInicio", label: "periodoInicio", type: "number", placeholder: "YYYYMM" },
        { name: "periodoFin", label: "periodoFin", type: "number", placeholder: "YYYYMM" },
      ]}
    />
  );
}

export default VwAltasSuspencionesMovilConsultaPage;
