import logoSidebarLightUrl from "assets/branding/logo-sidebar-light.svg?url";
import logoSidebarDarkUrl from "assets/branding/logo-sidebar-dark.svg?url";

const API_CORE_URL = (
  import.meta.env.VITE_API_BASE_URL ||
  (import.meta.env.DEV ? "/api-core" : import.meta.env.VITE_API_CORE_URL) ||
  "https://localhost:7076"
).replace(/\/+$/, "");

export function toMediaUrl(pathOrUrl = "") {
  if (!pathOrUrl) return "";

  if (/^(https?:)?\/\//i.test(pathOrUrl) || pathOrUrl.startsWith("data:")) {
    return pathOrUrl;
  }

  const normalizedPath = pathOrUrl.replace(/^\/+/, "");

  return `${API_CORE_URL}/${normalizedPath}`;
}

const media = {
  brand: {
    light: logoSidebarLightUrl,
    dark: logoSidebarDarkUrl,
  },
  auth: {
    signInBg: toMediaUrl("storage/backgrounds/bg-sign-in-basic.jpeg"),
    signUpBg: toMediaUrl("storage/backgrounds/bg-sign-up-cover.jpeg"),
    resetPasswordBg: toMediaUrl("storage/backgrounds/bg-reset-cover.jpeg"),
  },
  billing: {
    masterCardLogo: toMediaUrl("storage/logos/mastercard.png"),
    visaLogo: toMediaUrl("storage/logos/visa.png"),
  },
  cards: {
    patternTree: toMediaUrl("storage/illustrations/pattern-tree.svg"),
  },
  projects: {
    logoXD: toMediaUrl("storage/small-logos/logo-xd.svg"),
    logoAtlassian: toMediaUrl("storage/small-logos/logo-atlassian.svg"),
    logoSlack: toMediaUrl("storage/small-logos/logo-slack.svg"),
    logoSpotify: toMediaUrl("storage/small-logos/logo-spotify.svg"),
    logoJira: toMediaUrl("storage/small-logos/logo-jira.svg"),
    logoInvision: toMediaUrl("storage/small-logos/logo-invision.svg"),
  },
  people: {
    bruceMars: toMediaUrl("storage/people/bruce-mars.jpg"),
    kal: toMediaUrl("storage/people/kal-visuals-square.jpg"),
    marie: toMediaUrl("storage/people/marie.jpg"),
    ivana: toMediaUrl("storage/people/ivana-square.jpg"),
    team1: toMediaUrl("storage/people/team-1.jpg"),
    team2: toMediaUrl("storage/people/team-2.jpg"),
    team3: toMediaUrl("storage/people/team-3.jpg"),
    team4: toMediaUrl("storage/people/team-4.jpg"),
  },
  profile: {
    headerBg: toMediaUrl("storage/backgrounds/bg-profile.jpeg"),
  },
};

export default media;