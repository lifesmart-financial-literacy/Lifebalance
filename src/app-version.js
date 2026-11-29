export const APP_VERSION = process.env.REACT_APP_VERSION || "1.0.4";
export const APP_GIT_SHA = process.env.REACT_APP_GIT_SHA || "";
export const APP_VERSION_LABEL = `v${APP_VERSION}`;
export const APP_VERSION_TITLE = APP_GIT_SHA
  ? `${APP_VERSION_LABEL} (${APP_GIT_SHA})`
  : APP_VERSION_LABEL;
