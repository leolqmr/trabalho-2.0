#!/usr/bin/env bash
# Executar DENTRO do container Keycloak por meio do comando documentado.
set -euo pipefail
umask 077
config=$(mktemp)
rm -f "$config"
trap 'rm -f "$config"' EXIT
kcadm=/opt/keycloak/bin/kcadm.sh
read -rp 'Email ficticio do professor de demonstracao: ' email
if [[ ! "$email" =~ ^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$ ]]; then
  echo 'Email invalido.' >&2; exit 1
fi
read -rsp 'Senha forte do professor (minimo 12 caracteres): ' password; echo
[[ ${#password} -ge 12 ]] || { echo 'Senha curta.' >&2; exit 1; }
"$kcadm" config credentials --config "$config" --server http://localhost:8080/auth --realm master --user "$KC_BOOTSTRAP_ADMIN_USERNAME" --password "$KC_BOOTSTRAP_ADMIN_PASSWORD"
# Falha se o usuario ja existir: nao substitui credenciais de usuarios existentes.
id=$("$kcadm" create users --config "$config" -r Local -i -s "username=$email" -s "email=$email" -s enabled=true -s emailVerified=true -s firstName=Professor -s lastName=Demo)
"$kcadm" set-password --config "$config" -r Local --userid "$id" --new-password "$password"
"$kcadm" add-roles --config "$config" -r Local --uid "$id" --rolename sys_sistema-admin --rolename sys_sistema-users
unset password
printf 'Professor criado: %s\n' "$email"
