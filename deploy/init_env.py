"""Cria arquivo privado de ambiente com senhas hexadecimais (seguras em URLs)."""
import argparse
import os
from pathlib import Path
import re
import secrets

p = argparse.ArgumentParser()
p.add_argument('host', help='Dominio sem https:// ou caminho; localhost para ensaio')
a = p.parse_args()
host = a.host.lower()
if host != 'localhost' and (len(host) > 253 or not re.fullmatch(r'(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z](?:[a-z0-9-]{0,61}[a-z0-9])?', host)):
    p.error('Informe somente um dominio DNS valido ou localhost.')
root = Path(__file__).resolve().parents[1]
path = root / '.env.deploy'
text = f'PUBLIC_HOST={host}\nAPP_DB_PASSWORD={secrets.token_hex(24)}\nKC_DB_PASSWORD={secrets.token_hex(24)}\nKC_ADMIN_USER=p07-admin\nKC_ADMIN_PASSWORD={secrets.token_hex(24)}\nKEYCLOAK_IMAGE=quay.io/keycloak/keycloak:26.8.2\n'
try:
    fd = os.open(path, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600)
except FileExistsError:
    p.error('.env.deploy ja existe; nao sera sobrescrito (volumes dependem das senhas).')
with os.fdopen(fd, 'w', encoding='utf-8', newline='\n') as f:
    f.write(text)
print('Arquivo .env.deploy criado. Nao publique nem compartilhe seu conteudo.')
