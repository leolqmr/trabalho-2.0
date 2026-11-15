# P07 — Sprint 3 | Projeto manual de testes

**Projeto:** Controle de Frequência

**Disciplina:** Desenvolvimento de Software

**Data da revisão técnica preparatória:** 09/11/2026

**Branch:** `sprint3/refeita-token-2026`

**Commit-base:** `c9028b6acd31e72cb804a034149aab6ae34cedb5`

**Integrantes:** Saulo, Tiago, Leonardo, Fernando e Daniel.

**Status do artefato:** a matriz foi registrada antes da V1 e revisada tecnicamente com assistência do ChatGPT. Em 15/11/2026, foi complementada com pareceres técnicos e com o mapeamento V1/V2 já registrado na matriz de rastreabilidade.

## 1. Objetivo e metodologia

Este documento apresenta o projeto de testes das funcionalidades de chamada por código temporário e consulta de frequência do sistema P07.

Foram selecionadas quatro histórias de usuário e definidos previamente os comportamentos esperados, utilizando duas técnicas principais:

- **Particionamento de equivalência:** divisão das entradas e estados em classes que devem produzir comportamentos semelhantes.

- **Análise de valores-limite:** verificação dos valores imediatamente abaixo, exatamente sobre e imediatamente acima das fronteiras das regras de negócio.

O projeto contém 15 critérios de aceitação, 15 cenários manuais, 30 partições de equivalência e 15 valores-limite.

A matriz constitui referência para a análise das suítes V1 e V2. Seus resultados esperados foram definidos para cenários de teste; as colunas de cobertura, atualizadas posteriormente, indicam **associação dos casos de teste por inspeção**, não execução direta dos cenários manuais nem aprovação dos oráculos por cada integrante.

## 2. Histórias de usuário

| ID | História |
|---|---|
| US01 | Como professor, quero abrir uma chamada com código temporário para registrar a presença dos alunos durante um período limitado. |
| US02 | Como aluno matriculado, quero informar o código de uma chamada ativa para registrar minha presença. |
| US03 | Como aluno, quero consultar as chamadas das minhas turmas sem acessar informações sigilosas. |
| US04 | Como professor ou aluno, quero consultar a frequência e a classificação do risco de faltas. |

## 3. Critérios de aceitação e cenários manuais

**Leitura das colunas:** “Sim” = há testes associados à condição; “Parcial” = associação incompleta; “Não” = nenhum teste correspondente identificado na respectiva versão. A suíte V2 incorpora a V1 e os casos complementares EVO. A associação foi aferida posteriormente na `matriz-rastreabilidade.md`.

| Requisito | Entrada ou estado | Resultado esperado | Caso | Coberto v1? | Coberto v2? |
|---|---|---|---|---|---|
| US01-CA01 | Geração de código temporário | Gerar exatamente oito letras maiúsculas, sem I e O. Códigos digitados com caracteres proibidos ou comprimento incorreto não devem ser aceitos. | M01 | Sim | Sim |
| US01-CA02 | Duração 0, 1, 15, 16 ou 2,5 minutos | Aceitar apenas inteiros entre 1 e 15, inclusive. Rejeitar os demais valores. | M02 | Sim | Sim |
| US01-CA03 | Abertura de chamada válida | Retornar o código ao professor na abertura e persistir somente os dados necessários à sua verificação, incluindo hash e salt, sem armazenar o código puro. | M03 | Sim | Sim |
| US01-CA04 | Identificador de aula inexistente | Recusar a abertura sem criar uma chamada associada à aula inexistente. | M04 | Sim | Sim |
| US02-CA01 | E-mail ausente, aluno não matriculado ou aluno matriculado | Somente o aluno identificado e matriculado na turma pode registrar presença. | M05 | Sim | Sim |
| US02-CA02 | Chamada ativa, expirada ou encerrada | Permitir registro somente durante a janela ativa. | M06 | Sim | Sim |
| US02-CA03 | Código incorreto ou código correto com minúsculas e espaços externos | Rejeitar código incorreto. Normalizar a entrada conforme a regra prevista e aceitar o código correto. | M07 | Sim | Sim |
| US02-CA04 | Quinta e sexta tentativas | Permitir a quinta tentativa, respeitadas as demais regras; bloquear a sexta tentativa quando o limite de erros for atingido. | M08 | Não | Sim |
| US02-CA05 | Primeira presença e tentativa repetida | Registrar a primeira presença e impedir duplicidade, preservando a idempotência da operação. | M09 | Parcial | Sim |
| US03-CA01 | Consulta sem e-mail | Retornar lista vazia, sem consultar dados de um aluno não identificado. | M10 | Sim | Sim |
| US03-CA02 | Aluno matriculado consultando chamadas | Retornar somente chamadas pertinentes às suas turmas, sem expor hash ou salt. | M11 | Parcial | Sim |
| US03-CA03 | Chamada ausente, expirada ou com presença registrada | Informar estado e quantidade de presentes de forma consistente com os dados registrados. | M12 | Não | Sim |
| US04-CA01 | Percentuais de faltas 14,9%, 15%, 25% e 25,1% | Classificar respectivamente como REGULAR, ATENCAO, ATENCAO e CRITICO. | M13 | Sim | Sim |
| US04-CA02 | Zero aulas ou aulas com presenças e faltas | Calcular o percentual corretamente, com arredondamento de uma casa decimal e sem divisão por zero. | M14 | Sim | Sim |
| US04-CA03 | Consulta por aluno/turma e consulta pessoal por e-mail | Respeitar os filtros de aluno, turma e e-mail, tratar registros inexistentes e ordenar o histórico do mais recente para o mais antigo. | M15 | Não | Sim |

## 4. Partições de equivalência

**Cobertura por associação:** V1 = 20/30 partições; V2 = 30/30. O indicador não comprova por si só que os respectivos oráculos estejam corretos.

As classes abaixo representam entradas e estados relevantes. A classificação válida ou inválida refere-se à operação analisada, não à validade geral dos dados.

| ID | Partição | Classe | Resultado esperado | Coberto v1? | Coberto v2? |
|---|---|---|---|---|---|
| P01 | Código com oito letras permitidas | Válida | Código aceito quando correto e chamada ativa | Sim | Sim |
| P02 | Código com I/O ou comprimento incorreto | Inválida | Código rejeitado | Sim | Sim |
| P03 | Código correto em minúsculas ou com espaços externos | Válida | Entrada normalizada e validada | Sim | Sim |
| P04 | Duração inteira de 1 a 15 minutos | Válida | Chamada criada com duração solicitada | Sim | Sim |
| P05 | Duração menor que 1 minuto | Inválida | Abertura rejeitada | Sim | Sim |
| P06 | Duração maior que 15 minutos | Inválida | Abertura rejeitada | Sim | Sim |
| P07 | Duração fracionária | Inválida | Abertura rejeitada | Sim | Sim |
| P08 | Aula inexistente | Inválida | Chamada não criada | Sim | Sim |
| P09 | E-mail ausente no registro | Inválida | Presença não registrada | Sim | Sim |
| P10 | Chamada inexistente | Inválida | Presença não registrada | Sim | Sim |
| P11 | Aluno não matriculado na turma | Inválida | Presença não registrada | Sim | Sim |
| P12 | Chamada expirada | Inválida | Registro recusado | Sim | Sim |
| P13 | Código incorreto | Inválida | Registro recusado e tentativa contabilizada conforme regra | Sim | Sim |
| P14 | Código correto, aluno apto e chamada ativa | Válida | Presença registrada | Sim | Sim |
| P15 | Listagem sem e-mail | Entrada incompleta | Lista vazia | Sim | Sim |
| P16 | Listagem com e-mail de aluno matriculado | Válida | Somente chamadas das turmas pertinentes | Sim | Sim |
| P17 | Faltas inferiores a 15% | Válida | REGULAR | Sim | Sim |
| P18 | Faltas entre 15% e 25%, inclusive | Válida | ATENCAO | Sim | Sim |
| P19 | Faltas superiores a 25% | Válida | CRITICO | Sim | Sim |
| P20 | Nenhuma aula realizada | Válida | Percentual definido sem divisão por zero | Sim | Sim |
| P21 | Quinta tentativa permitida | Válida | Tentativa processada conforme código e estado da chamada | Não | Sim |
| P22 | Sexta tentativa após atingir o limite | Inválida | Tentativa bloqueada | Não | Sim |
| P23 | Chamada encerrada manualmente | Inválida para registro | Presença não registrada | Não | Sim |
| P24 | Presença já registrada | Válida | Nenhuma presença duplicada | Não | Sim |
| P25 | Consulta de status sem chamada | Válida | Estado sem chamada informado | Não | Sim |
| P26 | Consulta de status no instante de expiração | Válida para consulta | Estado expirado informado | Não | Sim |
| P27 | Consulta de aluno inexistente | Inválida | Retorno de ausência ou erro apropriado | Não | Sim |
| P28 | Consulta de aluno existente | Válida | Detalhes de frequência correspondentes ao aluno e à turma | Não | Sim |
| P29 | Consulta pessoal sem e-mail | Entrada incompleta | Não retornar dados pessoais de outros alunos | Não | Sim |
| P30 | Consulta pessoal com e-mail válido | Válida | Frequências correspondentes ao aluno | Não | Sim |

## 5. Análise de valores-limite

**Cobertura por associação:** V1 = 10/15 limites; V2 = 15/15. Os números correspondem à inspeção dos casos e às evidências das suítes, não a execução manual individual de cada cenário.

| ID | Entrada ou estado | Resultado esperado | Coberto v1? | Coberto v2? |
|---|---|---|---|---|
| L01 | Duração = 0 minuto | Rejeitar | Sim | Sim |
| L02 | Duração = 1 minuto | Aceitar | Sim | Sim |
| L03 | Duração = 15 minutos | Aceitar | Sim | Sim |
| L04 | Duração = 16 minutos | Rejeitar | Sim | Sim |
| L05 | Código com 7 letras | Rejeitar | Não | Sim |
| L06 | Código com 8 letras permitidas | Aceitar quando corresponder ao código correto | Sim | Sim |
| L07 | Código com 9 letras | Rejeitar | Não | Sim |
| L08 | Faltas = 14,9% | REGULAR | Sim | Sim |
| L09 | Faltas = 15% | ATENCAO | Sim | Sim |
| L10 | Faltas = 25% | ATENCAO | Sim | Sim |
| L11 | Faltas = 25,1% | CRITICO | Sim | Sim |
| L12 | Total de aulas = 0 | Não dividir por zero | Sim | Sim |
| L13 | Instante atual igual à expiração | Não permitir novo registro | Não | Sim |
| L14 | Quinta tentativa | Processar tentativa, respeitando demais validações | Não | Sim |
| L15 | Sexta tentativa após cinco erros | Bloquear | Não | Sim |

## 6. Revisão técnica da matriz

A revisão técnica identificou e tratou os seguintes pontos:

1. Separação conceitual entre geração de código e validação da entrada fornecida pelo aluno.

2. Explicitação dos resultados esperados para todas as partições.

3. Definição dos intervalos de classificação de faltas, incluindo as fronteiras de 15% e 25%.

4. Distinção entre quinta tentativa permitida e sexta tentativa bloqueada.

5. Definição do comportamento no instante exato da expiração.

6. Distinção entre consultas válidas sem resultados e operações de registro inválidas.

7. Preservação das colunas de cobertura na versão preparatória; atualização posterior em 15/11/2026 com o mapeamento documentado na matriz de rastreabilidade.

### Limitações da revisão

A revisão preparatória de 09/11 foi realizada sobre os requisitos e a matriz, sem execução do código-fonte naquela etapa. Os testes V1/V2 foram executados posteriormente.

Em caso de divergência entre regra de negócio e implementação, a equipe deverá avaliar se existe um defeito no código ou se o requisito precisa ser esclarecido. Não se deve alterar silenciosamente os resultados esperados apenas para fazer os testes passarem.

## 7. Registro de autoria e validação

- Responsável(eis): **Saulo, Tiago, Leonardo, Fernando e Daniel — integrantes do grupo**

- Data da validação: **Revisão técnica assistida em 09/11/2026**

- Ferramenta utilizada na revisão técnica: **ChatGPT (GPT-6).**

- Ajustes propostos na revisão técnica: **Detalhamento dos oráculos, tratamento das fronteiras e esclarecimento das partições.**

- SHA do commit inicial da matriz: **`8a4efe0`**

- SHA do commit da revisão técnica: **`f0f8138`** (revisões anteriores em `6ffe06a`).

### Declaração metodológica

A proposta inicial da matriz e sua revisão técnica utilizaram assistência de inteligência artificial. O documento não é apresentado como resultado de elaboração exclusivamente humana.

O projeto preparatório foi versionado antes da suíte V1. As medições e análises posteriores estão em `indicadores-medidos.md`, `matriz-rastreabilidade.md`, `llm-log.md` e `llm-log-v2.md`. As colunas de cobertura deste arquivo foram preenchidas apenas na revisão complementar de 15/11/2026, com base no mapeamento posterior; **não são evidência de conhecimento prévio desses resultados**.

## 8. Revisão técnica complementar da matriz de testes

**Projeto:** P07 — Sistema de Controle de Frequência

**Disciplina:** Desenvolvimento de Software

**Data da revisão complementar:** 15/11/2026

**Integrantes do projeto:** Saulo, Tiago, Fernando, Leonardo e Daniel

**Escopo:** 4 histórias de usuário, 15 critérios de aceitação, 30 partições de equivalência e 15 valores-limite.

### 8.1. Objetivo

Esta revisão técnica complementar tem como objetivo avaliar a consistência dos critérios de aceitação, a adequação das partições de equivalência, a identificação dos valores-limite e a correspondência entre os cenários manuais e as suítes de testes V1 e V2.

A avaliação considera a matriz preparatória, os critérios documentados, a matriz de rastreabilidade e os resultados registrados nas execuções da Sprint 3.

Os tópicos foram organizados em cinco áreas associadas nominalmente aos integrantes para facilitar uma eventual conferência. 

### 8.2. Análise da geração de códigos temporários — eixo sugerido para Saulo

**Critérios:** US01-CA01 a US01-CA04

**Casos manuais:** M01–M04

**Partições:** P01–P08

**Limites:** L01–L07

**Parecer técnico:**

Os critérios relacionados à abertura de chamadas temporárias apresentam uma separação adequada entre formato do código, validade temporal, persistência segura e existência da aula.

O conjunto de partições inclui entradas válidas e inválidas, contemplando códigos com caracteres proibidos, durações fora do intervalo permitido e identificadores de aulas inexistentes.

A análise de valores-limite considera corretamente durações de 0, 1, 15 e 16 minutos, além de códigos com 7, 8 e 9 caracteres.

A exigência de armazenamento de hash e salt está coerente com a finalidade de não persistir o código temporário em texto puro. Entretanto, a verificação de um algoritmo criptográfico específico não deve ser confundida com um requisito funcional, caso esse algoritmo não tenha sido explicitamente definido.

**Conclusão técnica:** os cenários são adequados para avaliar os comportamentos especificados da geração e abertura de chamadas, com ressalva para a independência dos oráculos em relação aos detalhes internos da implementação.

### 8.3. Análise do registro de presença — eixo sugerido para Tiago

**Critérios:** US02-CA01 a US02-CA03

**Casos manuais:** M05–M07

**Partições:** P09–P14

**Parecer técnico:**

Os critérios de identificação, matrícula e validação do código contemplam condições essenciais para impedir o registro indevido de presenças.

A matriz diferencia corretamente alunos matriculados e não matriculados, códigos válidos e inválidos, chamadas inexistentes e chamadas expiradas.

A normalização de letras minúsculas e espaços externos é tratada como comportamento esperado do sistema, permitindo distinguir uma entrada malformada de um código correto apresentado em formato diferente.

É importante que os oráculos verifiquem não apenas o resultado retornado pelo serviço, mas também a ausência de persistência indevida nos cenários rejeitados.

**Conclusão técnica:** os casos representam as principais condições de autorização e validação do registro de frequência. Testes com mocks são suficientes para verificar diversas regras do serviço, mas não substituem testes reais de integração com banco de dados.

### 8.4. Análise dos limites de tentativas e duplicidade — eixo sugerido para Fernando

**Critérios:** US02-CA04 e US02-CA05

**Casos manuais:** M08–M09

**Partições:** P21–P24

**Limites:** L13–L15

**Parecer técnico:**

A distinção entre a quinta tentativa permitida e a sexta tentativa bloqueada está adequadamente representada nas fronteiras definidas pela matriz.

O instante exato de expiração também constitui uma fronteira importante, pois pode revelar erros de comparação temporal.

O encerramento manual de uma chamada deve produzir o mesmo impedimento de novos registros, independentemente de ainda existir tempo disponível na janela originalmente configurada.

A prevenção de duplicidade está corretamente identificada como requisito de negócio. Uma segunda tentativa de registrar presença já existente não deve gerar um novo registro.

A análise comparativa demonstra que parte dessas situações estava ausente na V1 e foi contemplada na V2, especialmente pelos casos EVO01–EVO05.

**Conclusão técnica:** as fronteiras foram adequadamente selecionadas e os testes complementares da V2 melhoraram a verificação dos comportamentos de limite e idempotência.

### 8.5. Análise das consultas e da segurança dos dados — eixo sugerido para Leonardo

**Critérios:** US03-CA01 a US03-CA03

**Casos manuais:** M10–M12

**Partições:** P15–P16 e P25–P26

**Parecer técnico:**

Os critérios de consulta estão organizados de maneira coerente com a necessidade de restringir as informações apresentadas aos alunos.

O comportamento previsto para consultas sem e-mail está explicitamente definido, evitando resultados ambíguos.

A restrição das consultas às turmas pertinentes à matrícula representa um aspecto importante da consistência funcional e da proteção de informações.

A ausência de hash e salt nas respostas é uma condição relevante, pois esses dados pertencem à implementação interna da verificação dos códigos.

Os cenários de ausência de chamada, expiração e contagem de presentes complementam o conjunto de testes de consulta.

A matriz de rastreabilidade identifica cobertura parcial do critério US03-CA02 na V1 e sua complementação na V2.

**Conclusão técnica:** os cenários apresentam boa abrangência das condições de consulta previstas, embora testes com mocks não comprovem isoladamente a segurança de todas as rotas HTTP em execução real.

### 8.6. Análise do cálculo de frequência — eixo sugerido para Daniel

**Critérios:** US04-CA01 a US04-CA03

**Casos manuais:** M13–M15

**Partições:** P17–P20 e P27–P30

**Limites:** L08–L12

**Parecer técnico:**

A matriz apresenta uma divisão consistente das faixas de classificação de risco por percentual de faltas.

As fronteiras de 14,9%, 15%, 25% e 25,1% permitem verificar mudanças de classificação nos valores definidos pelos critérios.

O cenário de zero aulas realizadas é relevante para verificar a prevenção de divisão por zero e a definição de um retorno consistente.

Os casos de consulta também consideram a existência ou ausência de aluno, o filtro por e-mail e a ordenação do histórico por data.

A V2 acrescentou cenários específicos para os métodos de consulta do serviço de frequência, ampliando a cobertura funcional em relação à V1.

**Conclusão técnica:** as classes de equivalência e os valores-limite são adequados às regras de frequência documentadas. A interpretação desses resultados pressupõe que as faixas de risco representam os critérios de aceitação efetivamente adotados pelo projeto.

### 8.7. Consolidação dos resultados

| Indicador | V1 | V2 |
|---|---:|---:|
| Testes aprovados | 24/24 | 39/39 |
| Cobertura de linhas | 66,30% | 92,39% |
| Cobertura de branches | 64,81% | 85,18% |
| Critérios com testes associados | 12/15 | 15/15 |
| Partições associadas a testes | 20/30 | 30/30 |
| Valores-limite associados a testes | 10/15 | 15/15 |

Na V1, dois dos 12 critérios associados aos testes apresentam cobertura parcial. Por esse motivo, o indicador de 12/15 não deve ser interpretado como comprovação de 12 critérios integralmente verificados.

Na V2, todos os 15 critérios possuem testes associados, conforme a matriz de rastreabilidade. Esse resultado representa cobertura por associação de casos, não demonstração de ausência de defeitos.

### 8.8. Parecer técnico consolidado

**Data: 15/11/2026**

A revisão complementar considera que a matriz possui estrutura consistente para avaliar os requisitos definidos para o Sistema de Controle de Frequência.

Foram examinados os critérios de aceitação, as classes de equivalência e os valores-limite, com identificação de situações válidas, inválidas e condições de fronteira.

A comparação com as suítes V1 e V2 demonstra evolução da abrangência dos cenários testados, especialmente nos casos de expiração, tentativas, duplicidade, consultas e frequência.

### 8.9. Registro de responsabilidade

| Integrante | Área sugerida para conferência |
|---|---|---|---|
| Saulo | Geração e abertura da chamada | Sim |
| Tiago | Identificação e registro de presença | Sim |
| Fernando | Tentativas, expiração e duplicidade | Sim |
| Leonardo | Consulta e proteção de dados | Sim |
| Daniel | Frequência e classificação de risco | Sim |
