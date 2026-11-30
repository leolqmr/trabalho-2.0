# Pitch — P07 Controle de Frequência

Sugestão de 7 minutos (ajuste ao limite oficial da disciplina). Cinco integrantes; usar somente evidências confirmadas.

| Tempo | Slide | Conteúdo | Responsável sugerido |
|---|---|---|---|
| 0:00–0:20 | 1. Capa | P07, equipe, proposta em uma frase | 1 |
| 0:20–1:00 | 2. Problema | Chamada manual toma tempo; acompanhamento de faltas fragmentado | 1 |
| 1:00–1:40 | 3. Solução | Plataforma centraliza turmas, presenças e histórico | 2 |
| 1:40–2:10 | 4. Funcionalidades | Professor administra; aluno registra presença com chave temporária e consulta frequência | 2 |
| 2:10–4:40 | 5. Demo | Dois navegadores: professor gera chave; aluno registra; professor confere | 3 |
| 4:40–5:25 | 6. Arquitetura | React → NestJS/Prisma → PostgreSQL; Keycloak; Docker + Caddy | 4 |
| 5:25–6:15 | 7. Qualidade | Métricas históricas da Sprint 3: baseline 58/58, V1 24/24, V2 39/39; branches 64,81% → 85,18% no mesmo escopo. Informar resultados reexecutados se disponíveis | 4 |
| 6:15–7:00 | 8. Entrega | URL real/QR após publicação, próximos passos, agradecimento | 5 |

## Abertura sugerida

Imagine uma turma grande em que parte de cada aula é usada para registrar presenças e em que os estudantes nem sempre sabem quantas faltas acumularam. Desenvolvemos o P07 para tornar esse processo mais rápido e centralizado: professores geram uma chave temporária, estudantes registram a própria presença e o histórico pode ser consultado em um único lugar.

## Demo preparada

1. Abrir o endereço HTTPS em duas sessões independentes e entrar antecipadamente como professor e aluno fictícios.
2. Professor abre turma e aula de demonstração, gera chave com duração de 3 minutos.
3. Aluno abre Minha frequência, insere a chave e confirma.
4. Professor atualiza a chamada e mostra presença. Aluno consulta histórico.
5. Se houver tempo, encerrar a chamada e mostrar rejeição em outra sessão de aluno ainda não registrado. Não gastar tempo esperando expirar.
6. Ter vídeo curto de reserva e ambiente local disponível. Não exibir senha, token, secrets ou dados reais.

## Encerramento sugerido

O P07 permite que o professor organize suas turmas e automatize a chamada enquanto o aluno acompanha sua própria frequência. A chave temporária limita a janela de registro, mas não comprova a presença física; como evolução, propomos mecanismos complementares e revisão de permissões por turma. A entrega é a versão validada do produto, com documentação e evidências de qualidade.

**Não afirmar** redução de tempo em percentual, deploy realizado, CI verde, segurança absoluta ou cobertura atual sem medir. Fontes internas: README e `docs/testes/indicadores-medidos.md` da main.
