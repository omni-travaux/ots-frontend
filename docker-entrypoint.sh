#!/bin/sh
cat > /usr/share/nginx/html/config.js <<EOF
window.__OTS_CONFIG__ = {
  oidcAuthority: "${OIDC_AUTHORITY}",
  oidcClientId: "${OIDC_CLIENT_ID}",
  oidcRedirectUri: "${OIDC_REDIRECT_URI}",
  oidcPostLogoutRedirectUri: "${OIDC_POST_LOGOUT_REDIRECT_URI}",
  appTitle: "${APP_TITLE:-OTS ERP}",
  appVersion: "${APP_VERSION:-dev}"
};
EOF
exec nginx -g 'daemon off;'
