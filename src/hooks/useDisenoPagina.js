import { useCallback, useEffect, useState } from "react";

import { getDisenoPagina } from "services/disenoService";
import { pickDisenoTexto } from "utils/disenoPick";

/**
 * Carga recursos de diseño para una `clavePagina` (BD / admin CRUD).
 * @param {string} clavePagina ej. "dashboard", "historial"
 * @param {{ locale?: string; includeGlobal?: boolean }} [opts]
 */
export function useDisenoPagina(clavePagina, opts = {}) {
  const { locale = "es", includeGlobal = true } = opts;
  const [resources, setResources] = useState(null);

  useEffect(() => {
    if (!clavePagina) {
      setResources({});
      return undefined;
    }
    let cancelled = false;
    (async () => {
      try {
        const data = await getDisenoPagina(clavePagina, { locale, includeGlobal });
        if (cancelled) return;
        const res = data?.resources ?? data?.Resources ?? {};
        setResources(typeof res === "object" && res !== null ? res : {});
      } catch {
        if (!cancelled) setResources({});
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [clavePagina, locale, includeGlobal]);

  const pick = useCallback(
    (slotKey, fallback = "") => pickDisenoTexto(resources ?? {}, slotKey) || fallback,
    [resources]
  );

  return { resources, pick };
}
