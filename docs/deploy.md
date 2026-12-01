# Sprint 4 — Guia de publicação

> Configuração proposta para uma VM Linux com Docker Compose v2, domínio DNS próprio e acesso SSH. Não é um deploy já realizado. Valide o ambiente e os critérios da disciplina antes de publicar. Use apenas usuários e dados fictícios na demonstração.

## Arquitetura

Caddy recebe HTTPS nas portas 80/443 e encaminha `/sistema/` para Nginx, `/sistema/api/*` para NestJS e os endpoints OIDC/recursos de `/auth/` para Keycloak. O backend valida o issuer público e usa `KEYCLOAK_INTERNAL_URL` para JWKS e a Admin API. PostgreSQL da aplicação e PostgreSQL do Keycloak estão em redes privadas e volumes separados. O console administrativo do Keycloak, o banco e o Swagger não são publicados. O serviço `migrate` usa a imagem de build com a CLI Prisma e termina antes de o backend iniciar. Não é necessário instalar Node na VM.

O perfil local original não muda. Os arquivos `Dockerfile.prod` são separados dos Dockerfiles originais. Keycloak 26.8.2 é proposto para um volume novo (versão com correções de segurança de 05/11/2026). Não monte os volumes antigos de desenvolvimento neste stack. Verifique atualizações de segurança antes de publicar.

**Atenção:** o sistema atual usa o papel ADMIN para todos os professores, com acesso de gerenciamento global, e confia na verificação de e-mail do Keycloak. O login é do realm próprio `Local`, não uma integração institucional real. O backend usa credenciais administrativas do Keycloak porque é assim que o módulo de Logins atual funciona; para produção institucional, migre para uma conta de serviço de privilégio mínimo, segregue professores por turma, revise LGPD e faça uma auditoria de segurança. Código temporário não prova presença física. Esta proposta destina-se a uma demonstração acadêmica controlada.

## 1. Ensaio local antes de enviar ao GitHub (Windows)

Na raiz, em branch `feat/sprint4-deploy`, abra Docker Desktop. Verifique portas 80 e 443 livres. Gere credenciais uma única vez:

```powershell
python deploy/init_env.py localhost

docker compose --env-file .env.deploy -f docker-compose.prod.yml config --quiet
docker compose --env-file .env.deploy -f docker-compose.prod.yml up -d --build
docker compose --env-file .env.deploy -f docker-compose.prod.yml ps -a
```

O nome do projeto `p07-production` isola os volumes do Compose anterior. `migrate` deve aparecer como `Exited (0)` e backend/Keycloak como `healthy`; proxy e frontend `Up`. O primeiro build pode baixar imagens/dependências e demorar. Se falhar, consulte logs do serviço específico (não publique credenciais):

```powershell
docker compose --env-file .env.deploy -f docker-compose.prod.yml logs --tail 100 migrate backend keycloak
```

Caddy cria uma CA local para localhost. Para checar apenas o health em ambiente local, use `curl.exe -k https://localhost/sistema/api/health` (não use `-k` em servidor público). Para o teste real de login, confie somente na CA local que o seu próprio Caddy gerou. Copie o certificado e confira a impressão digital antes de instalar, se sua política permitir:

```powershell
docker compose --env-file .env.deploy -f docker-compose.prod.yml cp proxy:/data/caddy/pki/authorities/local/root.crt deploy/local-root.crt
certutil -hashfile deploy/local-root.crt SHA256
```

Importe o certificado em **Autoridades de Certificação Raiz Confiáveis** do usuário atual (certmgr.msc), apenas para o ensaio, e remova-o depois. Nunca instale uma CA enviada por terceiros. Se não puder instalar a CA, use a VM com certificado público. Abra `https://localhost/sistema/` após o navegador confiar no certificado.

Crie uma conta fictícia de professor (não há usuários/senhas de demonstração predefinidos no realm):

```powershell
docker compose --env-file .env.deploy -f docker-compose.prod.yml exec keycloak bash /opt/keycloak/bootstrap-professor.sh
```

Informe e-mail fictício e uma senha forte. Guarde a senha privadamente. Entre na aplicação como professor e crie a conta de aluno fictício pela página Logins. Cadastre o mesmo e-mail na turma ou selecione a turma no cadastro de login. Execute `docs/aceitacao-sprint4.md`. Para parar, use `docker compose --env-file .env.deploy -f docker-compose.prod.yml down` sem `-v`.

## 2. Servidor Linux — publicação real

Requisitos sugeridos para ensaio acadêmico: VM com 2 vCPU, 4 GB RAM (preferencialmente 8 GB se compilar nela), 20 GB livres, Docker Engine e plugin Compose v2 atualizados, Git, Python 3, domínio DNS com A (e AAAA apenas se IPv6 estiver funcionando) apontando para o servidor. Permitir TCP 80/443 e SSH restrito a administradores; UDP 443 opcional. Não abra 5432, 5433, 8080, 9000, 3000 ou 5173. Consulte as regras da UFPE antes de contratar qualquer hospedagem. Não é necessário compartilhar o IP, chave SSH ou senhas no chat.

Após merge e CI aprovados, clone a versão revisada no servidor:

```bash
git clone https://github.com/leolqmr/trabalho-2.0.git
cd trabalho-2.0
git switch main
# Substitua pelo dominio REAL, sem https:// nem caminho.
python3 deploy/init_env.py frequencia.exemplo.org
chmod 600 .env.deploy
docker compose --env-file .env.deploy -f docker-compose.prod.yml config --quiet
docker compose --env-file .env.deploy -f docker-compose.prod.yml up -d --build
docker compose --env-file .env.deploy -f docker-compose.prod.yml ps -a
```

Caddy solicita um certificado público automaticamente quando DNS e portas estão corretos. **Não use `localhost` no servidor real**. Faça o smoke sem desabilitar TLS:

```bash
bash deploy/smoke.sh https://frequencia.exemplo.org
docker compose --env-file .env.deploy -f docker-compose.prod.yml exec keycloak bash /opt/keycloak/bootstrap-professor.sh
```

Repita o roteiro de aceitação com dois navegadores e um celular fora da rede local. Crie somente dados fictícios. Adicione a URL real ao README após validar, compartilhe credenciais por canal privado, e registre SHA, horário do deploy e resultado dos testes.

### 2b. Alternativa sem VM: PC + ngrok

Para a demonstração, o mesmo stack pode rodar no Docker Desktop de um integrante e ser publicado pelo domínio fixo gratuito do ngrok (`xxxx.ngrok-free.app`). O ngrok termina o HTTPS; o `Caddyfile.ngrok` faz o Caddy atender em HTTP e confiar nos cabeçalhos `X-Forwarded-*` da rede local. O sistema só fica no ar enquanto o PC, o Docker e o ngrok estiverem rodando, e o plano gratuito mostra uma página de aviso na primeira visita de cada navegador.

```powershell
ngrok config add-authtoken SEU_TOKEN
python deploy/init_env.py xxxx.ngrok-free.app
docker compose --env-file .env.deploy -f docker-compose.prod.yml -f docker-compose.ngrok.yml up -d --build
docker compose --env-file .env.deploy -f docker-compose.prod.yml -f docker-compose.ngrok.yml ps -a
# em outro terminal, mantido aberto:
ngrok http --url=https://xxxx.ngrok-free.app 80
```

Crie o professor com o mesmo `exec keycloak bash /opt/keycloak/bootstrap-professor.sh`, incluindo `-f docker-compose.ngrok.yml` no comando. Para parar, use `down` sem `-v`.

## 3. CI, atualizações e backups

O workflow `P07 - Validacao` é disparado em PRs e pushes na main. Ele compila e testa front/back, valida Compose, constrói as imagens e tenta levantar um ambiente efêmero com smoke HTTP e PostgreSQL real. Não faz deploy remoto nem usa secrets de produção. O job de smoke não substitui login e validação ponta a ponta. A equipe deve configurar proteção de branch para exigir checks verdes, se as permissões permitirem. Se falhar, leia os logs e corrija antes do merge.

Antes de atualizar, salve o SHA implantado e faça backup dos dois bancos. No Linux:

```bash
umask 077
mkdir -p deploy/backups
stamp=$(date +%Y%m%d-%H%M%S)
git rev-parse HEAD > "deploy/backups/$stamp.sha"
docker compose --env-file .env.deploy -f docker-compose.prod.yml exec -T postgres pg_dump -U frequencia -Fc frequencia_db > "deploy/backups/$stamp-app.dump"
docker compose --env-file .env.deploy -f docker-compose.prod.yml exec -T keycloak-db pg_dump -U keycloak -Fc keycloak > "deploy/backups/$stamp-keycloak.dump"
```

Proteja os backups e a cópia do `.env.deploy` fora da VM; teste restauração em ambiente separado. Para atualizar, pare o backend durante as migrations, execute `git pull --ff-only`, depois `docker compose --env-file .env.deploy -f docker-compose.prod.yml up -d --build --force-recreate migrate` (aguarde e confira exit code 0 via `ps -a`) e `docker compose --env-file .env.deploy -f docker-compose.prod.yml up -d --build`. Repita smoke e aceitação. Se a migração falhar, não force reset; investigue. Voltar o commit pode não ser compatível com o banco migrado; rollback de dados exige backup validado e planejamento. Nunca use `down -v` em ambiente com dados.

## 4. Troubleshooting

| Sintoma | Verificação |
|---|---|
| `migrate` não encerra com 0 | Logs, credenciais e saúde de `postgres`; não resetar banco. |
| 502 do proxy | `ps -a`, health do backend, configuração do Nginx. |
| Certificado inválido | DNS correto, portas abertas, logs de Caddy. Em localhost, CA local. |
| `invalid_redirect_uri` | Realm novo importado com PUBLIC_ORIGIN correto; URL exata `/sistema/`. Import de startup não altera um realm existente. |
| Login funciona mas API retorna 401 | issuer público, audience `sistema-back`, JWKS interno e logs backend. |
| Logins não funcionam | Credencial de administrador configurada e Admin API interna; não abrir `/auth/admin` publicamente. |
| Aluno não vê chamada | E-mail verificado no token, matrícula correspondente, prazo e turma correta. |

## Referências oficiais

- https://www.keycloak.org/server/hostname
- https://www.keycloak.org/server/reverseproxy
- https://www.keycloak.org/server/importExport
- https://www.keycloak.org/2026/11/keycloak-2682-released
- https://docs.docker.com/compose/how-tos/startup-order/
- https://caddyserver.com/docs/automatic-https
