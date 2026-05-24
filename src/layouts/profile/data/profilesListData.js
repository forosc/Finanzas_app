/**
=========================================================
* Material Dashboard 2 React - v2.2.0
=========================================================

* Product Page: https://www.creative-tim.com/product/material-dashboard-react
* Copyright 2023 Creative Tim (https://www.creative-tim.com)

Coded by www.creative-tim.com

 =========================================================

* The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.
*/

import media from "config/media";

export default [
  {
    image: media.people.kal,
    name: "Carlos M.",
    description: "Necesito revisar el último archivo enviado.",
    action: {
      type: "internal",
      route: "/pages/profile/profile-overview",
      color: "info",
      label: "revisar",
    },
  },
  {
    image: media.people.marie,
    name: "Laura G.",
    description: "El reporte mensual está listo para descargar.",
    action: {
      type: "internal",
      route: "/pages/profile/profile-overview",
      color: "info",
      label: "descargar",
    },
  },
  {
    image: media.people.ivana,
    name: "Iván P.",
    description: "¿Puedes validar el documento adjunto?",
    action: {
      type: "internal",
      route: "/pages/profile/profile-overview",
      color: "info",
      label: "validar",
    },
  },
  {
    image: media.people.team4,
    name: "Fernanda S.",
    description: "El archivo fue actualizado exitosamente.",
    action: {
      type: "internal",
      route: "/pages/profile/profile-overview",
      color: "info",
      label: "ver",
    },
  },
  {
    image: media.people.team3,
    name: "Jorge D.",
    description: "Por favor, revisa los permisos del documento.",
    action: {
      type: "internal",
      route: "/pages/profile/profile-overview",
      color: "info",
      label: "revisar",
    },
  },
];
