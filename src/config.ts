interface OtsConfig {
  oidcAuthority: string;
  oidcClientId: string;
  oidcRedirectUri: string;
  oidcPostLogoutRedirectUri: string;
  appTitle: string;
  appVersion: string;
}

declare global {
  interface Window {
    __OTS_CONFIG__?: Partial<OtsConfig>;
  }
}

export function getConfig(): OtsConfig {
  const runtime = window.__OTS_CONFIG__;
  return {
    oidcAuthority:             runtime?.oidcAuthority             || import.meta.env.VITE_OIDC_AUTHORITY || '',
    oidcClientId:              runtime?.oidcClientId              || import.meta.env.VITE_OIDC_CLIENT_ID || '',
    oidcRedirectUri:           runtime?.oidcRedirectUri           || import.meta.env.VITE_OIDC_REDIRECT_URI || '',
    oidcPostLogoutRedirectUri: runtime?.oidcPostLogoutRedirectUri || import.meta.env.VITE_OIDC_POST_LOGOUT_REDIRECT_URI || '',
    appTitle:                  runtime?.appTitle                  || import.meta.env.VITE_APP_TITLE || 'OTS ERP',
    appVersion:                runtime?.appVersion                || import.meta.env.VITE_APP_VERSION || 'dev',
  };
}
