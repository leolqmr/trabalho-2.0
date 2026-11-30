#!/usr/bin/env bash
set -euo pipefail
origin=${1:?Informe a origem HTTPS}
origin=${origin%/}
args=(--silent --show-error --max-time 10)
if [[ ${2:-} == --local ]]; then
  [[ "$origin" == 'https://localhost' ]] || { echo '--local permitido somente em https://localhost' >&2; exit 1; }
  args+=(--insecure) # somente certificado local efemero; nunca no deploy publico
fi
for ((i=0;i<90;i++)); do
  if curl "${args[@]}" --fail "$origin/sistema/api/health" >/dev/null 2>&1; then break; fi
  sleep 5
done
curl "${args[@]}" --fail "$origin/sistema/api/health" >/dev/null
html=$(curl "${args[@]}" --fail "$origin/sistema/")
asset=$(printf '%s\n' "$html" | grep -oE '/sistema/assets/[^" ]+\.js' | head -n 1)
[[ -n "$asset" ]]
curl "${args[@]}" --fail "$origin$asset" >/dev/null
# Deep link deve devolver HTML da SPA, nao 404.
curl "${args[@]}" --fail "$origin/sistema/minha-frequencia" >/dev/null
curl "${args[@]}" --fail "$origin/auth/realms/Local/.well-known/openid-configuration" | python3 -c 'import json,sys; d=json.load(sys.stdin); assert d["issuer"] == sys.argv[1]+"/auth/realms/Local", d["issuer"]' "$origin"
[[ $(curl "${args[@]}" -o /dev/null -w '%{http_code}' "$origin/sistema/api/v1/aulas") == 401 ]]
[[ $(curl "${args[@]}" -o /dev/null -w '%{http_code}' "$origin/auth/admin/") == 404 ]]
echo 'Smoke OK: banco/API, SPA/assets, issuer, autenticacao obrigatoria e admin nao publico.'
