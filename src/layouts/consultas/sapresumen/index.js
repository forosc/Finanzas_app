import ConsultaEndpointPage from "layouts/consultas/components/ConsultaEndpointPage";
import { getSapResumen } from "services/consultasBaseService";

function SapResumenConsultaPage() {
  return (
    <ConsultaEndpointPage
      title="Consulta SAP Resumen"
      endpointPath="/api/consultasBase/sapresumen"
      description="Consulta consolidada de sapresumen con filtros opcionales del contrato oficial."
      fetcher={getSapResumen}
      fields={[
        { name: "idconcepto", label: "idconcepto", type: "number" },
        { name: "ciclo", label: "ciclo", type: "number" },
        { name: "clasif1", label: "clasif1", type: "text" },
        { name: "clasif", label: "clasif", type: "text" },
        { name: "cuenta", label: "cuenta", type: "number" },
        { name: "periodoInicio", label: "periodoInicio", type: "number", placeholder: "YYYYMM" },
        { name: "periodoFin", label: "periodoFin", type: "number", placeholder: "YYYYMM" },
      ]}
    />
  );
}

export default SapResumenConsultaPage;
