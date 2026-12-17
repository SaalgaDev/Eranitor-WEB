# ERANITOR

**Estado atual — 2026-12-17:** P1 e P2 COMPLETED; P3.1 e P3.2 APPROVED; **P3 COMPLETED por decisão independente final do supervisor**. Adoção produtiva **BLOCKED**. O [encerramento P3](#encerramento-p3--aprovação-final-independente-2026-12-17) substitui os estados históricos de publicação/aceite pendentes abaixo, preservando sua proveniência. P4 não autorizada.

Plataforma de gerenciamento e otimização de estudos, desenvolvida como projeto acadêmico (TCC) de Desenvolvimento de Sistemas.

> **Planejar → Estudar → Registrar → Analisar → Adaptar → Melhorar**

---

## Sumário

- [Visão geral](#visão-geral)
- [Componentes do projeto](#componentes-do-projeto)
- [Site institucional](#site-institucional)
- [Aplicativo (TCC)](#aplicativo-tcc)
- [Banco de dados](#banco-de-dados)
- [Backend](#backend)
- [Regras de negócio](#regras-de-negócio)
- [Endpoints REST](#endpoints-rest)
- [Fases de implementação](#fases-de-implementação)
- [Equipe e cronograma](#equipe-e-cronograma)
- [Pontos em aberto](#pontos-em-aberto)

---

## Visão geral

| Item | Descrição |
| --- | --- |
| Produto principal | Aplicativo mobile |
| Público-alvo | Estudantes do ensino médio e candidatos a vestibular |
| Posicionamento | Assistente de gerenciamento de estudos. Não é professor nem substituto do estudante |
| Visão futura | Gamificação (XP, streaks, conquistas), inspirada em plataformas como Duolingo |

### Conceitos do projeto

Matérias, tópicos, tarefas, agenda, sessões de estudo, controle de tempo, metas, progresso, dashboards, métricas, relatórios, Pomodoro, Active Recall, Spaced Repetition, Técnica Feynman, Mapas Mentais, gamificação e sugestões baseadas em dados.

### Regras de comunicação

- O ERANITOR **organiza, acompanha, mede, lembra, analisa, sugere e incentiva**.
- Nunca prometer aprovação, aumento de notas ou resultados garantidos.
- Nunca afirmar que uma funcionalidade existe se ela não foi implementada ou oficialmente definida. Se não estiver definida, perguntar ou apresentar como proposta.

---

## Componentes do projeto

| Componente | Tecnologia | Estado |
| --- | --- | --- |
| Site + área do estudante | Angular 18, SCSS | Pronto e integrado à API |
| App mobile | (equipe do mobile) | Em desenvolvimento, usará a mesma API |
| Backend | Java, Spring Boot, JWT, PostgreSQL (Supabase), Render | No ar e conectado ao site |

---

## Site institucional

### Objetivo

Ser a porta de entrada oficial do ERANITOR, com foco total em conversão:

**Conhecer → Entender → Baixar**

O site **não substitui o app**. Ele apresenta o produto, gera confiança e direciona para o download.

### Premissas técnicas

- Login e cadastro reais (JWT); a área do estudante lê e grava matérias, tópicos, tarefas, agenda e tempo de estudo na API.
- O site chama sempre `/api/...`: em desenvolvimento o `proxy.conf.json` repassa para `https://eranitor-backend.onrender.com`; na Vercel, o `vercel.json` faz o mesmo. Assim não há bloqueio de CORS.
- Prioridade das tarefas calculada com a mesma fórmula do backend (`services/prioridade.ts`), com o bloco "O que estudar hoje".
- Cronômetro de estudo (livre ou pomodoro) com tela cheia; o tempo é registrado após confirmação.
- Rodar localmente: `npm install` e `npm start` (precisa de internet, pois usa a API).
- Angular 18, escolhido para casar com o código do app.
- SCSS com design tokens centralizados.

### Páginas

| Página | Conteúdo |
| --- | --- |
| Home | Identidade visual, slogan, explicação breve, CTA de download, botão "conhecer mais", elementos visuais do app. Deve responder: "O que é o ERANITOR e por que eu deveria conhecê-lo?" |
| Sobre Nós | Proposta, como funciona, recursos, benefícios e diferenciais. Sem linguagem técnica (nada de banco, API, JWT ou arquitetura) |
| Contato | Totalmente estática, sem formulário com backend |
| Download | Foco quase exclusivo na instalação: chamada clara, plataformas, botões das lojas, QR Code quando aplicável, instruções e compatibilidade |

**Páginas futuras** (preparar a arquitetura, não criar sem necessidade): Quem somos, Suporte, FAQ, Política de Privacidade, Termos de Uso, Funcionalidades, Novidades, Blog e páginas por plataforma.

### Componentes

- **Compartilhados:** Logo, CtaButton, LoopDiagram, PhoneMockup, FeatureCard, StoreBadge.
- **Layout:** Header, Footer.

### Identidade visual

- Estética **"sticker"**: sombras offset duras, bordas grossas em formato pílula, tom jovem e gamificado.
- Tecnológica, jovem, acadêmica, moderna, limpa, profissional e levemente futurista.
- Mockups de referência foram usados apenas como estilo visual, não como template.
- Não alterar arbitrariamente logotipo, cores, tipografia, proporções ou elementos gráficos. Mudança significativa exige justificativa de UX/UI ou branding.

**Paleta oficial (tokens):**

| Cor | Hex |
| --- | --- |
| Fundo escuro | `#060A10` |
| Azul profundo | `#101A2B` |
| Azul claro | `#95C5EB` |
| Cinza | `#BCBCBF` |
| Creme | `#FFF5E8` |

### Decisões travadas

- **Tokens em arquivo único** (`_tokens.scss`): trocar a paleta exige editar só esse arquivo.
- **Logo isolado em componente próprio**: trocar o asset exige alterar um único arquivo.
- **Sem dados inventados**: badges das lojas marcados como "em breve", sem links de download falsos.
- **Prova social** (estrelas, avatares) apenas como placeholders visuais genéricos, sem números inventados.
- **Estilo de trabalho iterativo**: versão funcional primeiro, depois conteúdo definitivo, links reais e refinamentos.
- Facilidade de atualização futura vale mais que completude inicial.

### Próximos passos

- [ ] Substituir placeholders por copy, links e assets oficiais.
- [ ] Trocar o SVG placeholder do Logo pelo oficial.
- [ ] Ativar os links reais das lojas quando o app for publicado.
- [ ] Refinar páginas conforme a identidade do produto se consolidar.

### Diretrizes de desenvolvimento

**Prioridade de decisão:**
Segurança → Funcionalidade → Experiência do usuário → Performance → Manutenibilidade → Estética

| Área | Diretrizes |
| --- | --- |
| UX | Clareza, hierarquia visual, feedback, consistência. CTAs com texto claro. Evitar excesso de elementos, animações, pop-ups e textos longos |
| Responsividade | Mobile-first. Deve funcionar em smartphones, tablets, notebooks e desktops |
| Acessibilidade | HTML semântico, headings hierárquicos, `alt` em imagens, contraste, navegação por teclado, estados de foco, labels, respeito a `prefers-reduced-motion` |
| Segurança | Sem secrets ou API keys no repositório, sem `eval`, sem HTML arbitrário sem sanitização, links externos tratados com segurança, downloads apenas de fontes oficiais |
| Código | Legível, reutilizável, baixo acoplamento, alta coesão, componentes pequenos, sem duplicação, sem dependências desnecessárias |
| Arquitetura | Simples e proporcional. Separar componentes, páginas, layouts, estilos, assets, dados, serviços e configurações |
| Performance | Imagens otimizadas, lazy loading, pouco JS, fontes eficientes, cache, Core Web Vitals |
| SEO | Title e meta description por página, headings semânticos, URLs amigáveis, Open Graph, favicon, sitemap, robots.txt, dados estruturados quando fizer sentido |
| Download | Botões claros e consistentes. Nunca inventar links. Usar placeholders identificados até a publicação. Priorizar Google Play, App Store e plataformas oficiais. Nunca apontar para APKs de origem desconhecida |
| Assets | Screenshots reais, mockups do app e ilustrações coerentes com a marca. Sem imagens genéricas |

**Regra contra overengineering:** antes de adicionar biblioteca, framework, serviço, backend ou dependência, perguntar se a tecnologia é realmente necessária para o objetivo do site.

**Checklist antes de implementar:** é necessário? Condiz com o ERANITOR? Melhora a UX? Mantém o código saudável? É seguro, responsivo e acessível? Tem impacto aceitável na performance? É fácil de manter? Está preparado para evoluir?

---

## Aplicativo (TCC)

### Frontend

- Angular 17+ com standalone components, TypeScript, SCSS, routing e Git/GitHub.
- Arquivo `CLAUDE.md` com contexto do projeto.
- Estrutura de pastas: `core`, `shared`, `layout`, `features`.
- Convenção do Angular CLI neste projeto: sem sufixo `Component` (o arquivo `perfil.ts` exporta a classe `Perfil`).
- Componente compartilhado `Logo` com inputs `variant`, `size` e `layout`.
- Telas prontas: Splash e Login.
- Implementação deve seguir fielmente os wireframes.

### Design system do app

| Item | Valor |
| --- | --- |
| Cores | `#101A2B`, `#D2CFCB`, `#9ECCFA` |
| Fundo | `linear-gradient` |
| Fonte | Righteous |

---

## Banco de dados

PostgreSQL. Todas as chaves estrangeiras usam `ON DELETE CASCADE`.

### Tabelas

**Usuario**

| Coluna | Tipo | Restrições |
| --- | --- | --- |
| `idUsuario` | SERIAL | PK |
| `Nome` | VARCHAR(100) | NOT NULL |
| `Login` | VARCHAR(50) | NOT NULL, UNIQUE |
| `SenhaHash` | VARCHAR(255) | NOT NULL |
| `Serie` | VARCHAR(20) | |
| `Instituicao` | VARCHAR(150) | |
| `CriadoEm` | TIMESTAMP | NOT NULL |

**Materia**

| Coluna | Tipo | Restrições |
| --- | --- | --- |
| `idMateria` | SERIAL | PK |
| `Usuario_idUsuario` | INT | FK → Usuario, NOT NULL |
| `nome` | VARCHAR(100) | NOT NULL |
| `ativa` | BOOLEAN | NOT NULL, DEFAULT TRUE |

**Topico**

| Coluna | Tipo | Restrições |
| --- | --- | --- |
| `idTopico` | SERIAL | PK |
| `Materia_idMateria` | INT | FK → Materia, NOT NULL |
| `Nome` | VARCHAR(150) | NOT NULL |
| `Concluido` | BOOLEAN | NOT NULL, DEFAULT FALSE |

**Tarefa**

| Coluna | Tipo | Restrições |
| --- | --- | --- |
| `idTarefa` | SERIAL | PK |
| `Materia_idMateria` | INT | FK → Materia, NOT NULL |
| `Usuario_idUsuario` | INT | FK → Usuario, NOT NULL |
| `Titulo` | VARCHAR(150) | NOT NULL |
| `Descricao` | TEXT | |
| `DataVencimento` | DATE | |
| `Cor` | VARCHAR(20) | |
| `Concluida` | BOOLEAN | NOT NULL, DEFAULT FALSE |
| `CriadoEm` | TIMESTAMP | NOT NULL |

**Agenda**

| Coluna | Tipo | Restrições |
| --- | --- | --- |
| `idAgenda` | SERIAL | PK |
| `Usuario_idUsuario` | INT | FK → Usuario, NOT NULL |
| `Data_2` | DATE | NOT NULL |
| `Titulo` | VARCHAR(150) | NOT NULL |
| `Tipo` | VARCHAR(20) | |

**Desempenho**

| Coluna | Tipo | Restrições |
| --- | --- | --- |
| `idDesempenho` | SERIAL | PK |
| `Materia_idMateria` | INT | FK → Materia, NOT NULL |
| `Usuario_idUsuario` | INT | FK → Usuario, NOT NULL |
| `Mes` | SMALLINT | NOT NULL |
| `Ano` | INT | NOT NULL |
| `HorasConcluidas` | INT | NOT NULL, DEFAULT 0 |
| `HorasMeta` | INT | NOT NULL |

**TempoEstudo**

| Coluna | Tipo | Restrições |
| --- | --- | --- |
| `idTempoEstudo` | SERIAL | PK |
| `Materia_idMateria` | INT | FK → Materia, NOT NULL |
| `Usuario_idUsuario` | INT | FK → Usuario, NOT NULL |
| `Mes` | SMALLINT | NOT NULL |
| `Ano` | INT | NOT NULL |
| `MinutosAtividade` | INT | NOT NULL, DEFAULT 0 |
| `MinutosVideo` | INT | NOT NULL, DEFAULT 0 |
| `MinutosApostila` | INT | NOT NULL, DEFAULT 0 |

### Relacionamentos

- `Usuario` 1:N `Materia`, `Agenda`, `Tarefa`, `Desempenho`, `TempoEstudo`
- `Materia` 1:N `Topico`, `Tarefa`, `Desempenho`, `TempoEstudo`

---

## Backend

**Stack:** Java, Spring Boot, JPA/Hibernate, PostgreSQL, JWT (access + refresh token), BCrypt, Spring Security.

**Pacote base:** `com.eranitor.tcc`

### Camadas

| Camada | Classes |
| --- | --- |
| Entities | Usuario, Materia, Topico, Tarefa, Desempenho, TempoEstudo, Agenda |
| Services | AuthService, UsuarioService, MateriaService, TopicoService, TarefaService, PriorizacaoService, MetaService, ProgressoService, DesempenhoService, TempoEstudoService, AgendaService, NotificacaoService, RelatorioService |
| Controllers | Auth, Usuario, Materia, Topico, Tarefa, Progresso, Meta, Desempenho, TempoEstudo, Agenda, Notificacao, Relatorio |
| Repositories | Um `JpaRepository` por entidade, com queries derivadas por usuário, matéria, período, status e tipo |

---

## Regras de negócio

| RN | Descrição | Status |
| --- | --- | --- |
| RN001 | **Autenticação**: login e senha validados com BCrypt, retorna JWT e refresh token | Implementável |
| RN002 | **Criação de conta**: nome, login, senha, série e instituição. Senha forte (8+ caracteres, maiúscula, minúscula, número e especial). Login único | Implementável |
| RN003 | **Meta semanal**: o usuário define a meta total (ex.: 28h). O `MetaService` sugere divisão igual entre matérias ativas (28 ÷ 4 = 7h). O usuário ajusta por matéria. Salva em `Desempenho.horasmeta` | Adaptada |
| RN004 | **Progresso**: % de tarefas concluídas (geral e por matéria) e `horasconcluidas` vs `horasmeta` | Implementável |
| RN005 | **Registro manual de tempo**: 3 tipos (atividade, vídeo, apostila) em `TempoEstudo` | Implementável |
| RN006 | **CRUD de matérias** (hard delete) | Implementável |
| RN007 | **CRUD de tópicos** (hard delete, marcar concluído) | Implementável |
| RN008 | **CRUD de tarefas e priorização**: prioridade calculada em tempo real, não armazenada | Adaptada |
| RN009 | **Calendário**: agenda (PROVA, ATIVIDADE, APRESENTACAO, TRABALHO) e tarefas com data de vencimento e cor | Implementável |
| RN010 | **Notificações**: sem tabela e sem scheduler. O `NotificacaoService` monta a mensagem e o frontend exibe | Adaptada |
| RN011 | **Sincronização** com o banco (persistência) | Implementável |
| RN012 | **Perfil**: nome, login, série, instituição, lista de matérias e alteração de senha | Implementável |
| RN013 | **Sempre online**: responsabilidade do frontend Angular (`navigator.onLine`, modal "Sem conexão", fila de requisições offline). O backend retorna 503 se o banco estiver indisponível | Frontend |
| RN014 | **Relatórios**: JSON gerado por queries, o frontend faz o download. Sem arquivo no servidor | Adaptada |

### Fórmula de priorização (RN008)

```
prioridade = (atraso × 5) + (proximidade × 3) − (progresso_materia × 2)
```

- **Atraso:** dias após `datavencimento`, se `concluida = false` e hoje > vencimento.
- **Proximidade:** dias até o vencimento (janela de 0 a 14 dias, com peso crescente).
- **Progresso da matéria:** % de tarefas concluídas (reduz a prioridade).
- Calculada sob demanda em `PriorizacaoService.getTarefasOrdenadas(usuarioId)`.

> O histórico do projeto cita uma versão com o termo `Dificuldade × 2`. Esse campo não existe no schema atual, por isso foi removido na adaptação.

### Mensagem diária (RN010)

- Template: `Você completou X% esta semana! Próximas: [tarefa1, tarefa2]`
- Headers: `X-Notificacao-Diaria` e `X-Ultima-Notificacao`.

### Relatório (RN014)

```json
{
  "periodo": "Jan-Jun 2026",
  "desempenho": [{ "materia": "", "percentual": 0, "horas": 0 }],
  "tempo_estudo": [{ "materia": "", "exercicio": 0, "video": 0, "apostila": 0 }],
  "eventos": [{ "data": "", "tipo": "", "titulo": "" }]
}
```

---

## Endpoints REST

| Domínio | Endpoints |
| --- | --- |
| Auth | `POST /auth/login`, `POST /auth/refresh`, `POST /auth/register` |
| Usuário | `GET /usuarios/perfil`, `PUT /usuarios/perfil`, `PUT /usuarios/senha` |
| Matérias | `GET /materias`, `POST /materias`, `PUT /materias/{id}`, `DELETE /materias/{id}` |
| Tópicos | `GET /materias/{id}/topicos`, `POST /topicos`, `PUT /topicos/{id}`, `DELETE /topicos/{id}` |
| Tarefas | `GET /tarefas`, `GET /materias/{id}/tarefas`, `GET /tarefas/proximas`, `POST /tarefas`, `PUT /tarefas/{id}`, `PATCH /tarefas/{id}/concluir`, `DELETE /tarefas/{id}` |
| Progresso | `GET /progresso` |
| Metas | `POST /metas`, `GET /metas/distribuicao`, `PUT /metas/{materiaId}/{mes}/{ano}`, `GET /metas/{mes}/{ano}` |
| Desempenho | `GET /desempenho/{mes}/{ano}` |
| Tempo de estudo | `POST /tempo-estudo`, `GET /tempo-estudo/{mes}/{ano}`, `GET /tempo-estudo/semana` |
| Agenda | `GET /agenda/{mes}/{ano}`, `GET /agenda/{data}`, `POST /agenda`, `PUT /agenda/{id}`, `DELETE /agenda/{id}` |
| Notificações | `GET /notificacoes/diaria` |
| Relatórios | `GET /relatorios/periodo`, `GET /relatorios/materia/{id}`, `GET /relatorios/tempo-estudo` |

---

## Fases de implementação

- [ ] **Fase 1 — Auth e Perfil:** Usuario, AuthService/Controller, UsuarioService/Controller, JWT, BCrypt, Spring Security, testes.
- [ ] **Fase 2 — Matérias e Tópicos:** entities, services, controllers e testes de CRUD.
- [ ] **Fase 3 — Tarefas e Priorização:** Tarefa, TarefaService/Controller, PriorizacaoService, `/tarefas/proximas`, testes de ordenação.
- [ ] **Fase 4 — Tempo, Meta e Progresso:** TempoEstudo, Desempenho, MetaService, ProgressoService, DesempenhoService e controllers.
- [ ] **Fase 5 — Calendário e Eventos:** Agenda, AgendaService/Controller, listagem por período.
- [ ] **Fase 6 — Notificações e Relatórios:** NotificacaoService/Controller, RelatorioService/Controller.

---

## Equipe e cronograma

- Equipe de 4 pessoas.
- Cronograma de 18 semanas, com **MVP previsto para as semanas 15 a 18**.

---

## Pontos em aberto

Divergências entre os materiais que precisam ser resolvidas:

| # | Ponto | Detalhe |
| --- | --- | --- |
| 1 | Coluna `role` | Aparece no documento de RNs (0 = USUARIO, 1 = ADMIN), mas não existe no SQL |
| 2 | Tipos de id | O documento de RNs usa BIGINT em alguns ids e FKs, o SQL usa SERIAL/INT |
| 3 | Tópico × Tarefa | O documento diz que Tópico 1:N Tarefa, mas a tabela `Tarefa` não tem FK para `Topico`. Métodos como `getTarefasByTopico` dependem disso |
| 4 | `Tarefa.CriadoEm` | TIMESTAMP no SQL, DATE no documento de RNs |
| 5 | Meta semanal | A RN003 fala em meta semanal, mas `Desempenho` armazena por mês e ano |
| 6 | Páginas do site | A instrução mestre prevê Home, Conheça e Download. O site gerado tem Home, Sobre Nós, Contato e Download, sem uma página "Conheça" separada |
| 7 | Versões do Angular | App em 17+, site em 18. Provavelmente intencional, vale confirmar |
| 8 | Status das RNs | O documento marca as RNs como ✅ (implementáveis), mas o checklist está desmarcado. Nenhuma deve ser tratada como já implementada |
| 9 | Diagramas | DER, Casos de Uso, Classes e Objeto ainda não foram incorporados a este documento |
## Ciclo de estudos — P3.1

Implementado em `/dashboard/ciclo`, sob os guards e o interceptor JWT existentes. Contrato backend aprovado: [souzzdev/Eranitor @ a5eb911](https://github.com/souzzdev/Eranitor/blob/a5eb911248adf2028d1e550ff4409e5022fe176e/docs/ciclo-estudos/api-contract.md). Adoção produtiva continua bloqueada no backend; esta implementação não autoriza merge, deploy ou P3.2. F-03 permanece adiado.

A tela permite selecionar matérias ativas já cadastradas, definir 1–40 horas e níveis 1–5, ordenar até 40 matérias com controles de teclado, criar/substituir a configuração completa, acompanhar e concluir sessões de 60 minutos, visualizar a sucessora, confirmar arquivamento com pendentes, paginar ciclos/execuções e consultar snapshots/configuração arquivada. Configuração vigente e composição preservada da execução são exibidas separadamente. Não há algoritmo de alocação no Angular; `metaSessoes` é recebido como número e apenas formatado para exibição, sem novo cálculo ou envio ao backend. Referências históricas de matéria nulas são preservadas.

Integração: POST `/ciclos`; GET/PUT/DELETE `/ciclos/atual`; POST `/ciclos/sessoes/{sessaoId}/concluir`; GET `/ciclos/historico`; GET `/ciclos/historico/{cicloId}/execucoes`; GET `/ciclos/historico/execucoes/{execucaoId}`. Todas usam `API_BASE` relativo e o interceptor existente, sem proprietário no payload de ciclos e sem chave de idempotência obrigatória. Respostas 204 são tratadas como corpo nulo. Erros usam `code/details`, inclusive duplicatas e sessões pendentes. Escritas são serializadas na interface; após sucesso ou erro, o estado autoritativo é relido. Gerações de leitura descartam respostas antigas de ciclo, páginas e detalhes; subscriptions são encerradas com o componente. Não há atualização otimista de sessões.

### Desenvolvimento e validação sem produção

O proxy padrão preexistente continua inalterado. Para testes locais, **use explicitamente** o proxy somente loopback, com backend autorizado e descartável na porta 8080:

```bash
npm ci --no-audit --no-fund
npm run ng -- serve --host 127.0.0.1 --proxy-config proxy.local.conf.json
CHROME_BIN=/caminho/do/chrome npm test -- --watch=false --browsers=ChromeHeadless
npm run build
./node_modules/.bin/tsc --noEmit -p tsconfig.app.json
```

Evidência local P3.1 (2026-12-16): **21 testes Jasmine/Karma aprovados**, zero falhas; nenhum spec de regressão preexistente foi encontrado na base. Testes de serviço cobrem os oito endpoints, corpo permitido, JWT via interceptor, 204, paginação, precisão/null e code/details. Componentes cobrem carregamento, erro, vazio, configuração, limites, cópia de snapshots, escrita serializada, confirmação e respostas antigas. Build Angular de produção e compilação TypeScript aprovados, sem dependências novas no projeto. A primeira compilação detectou uso de `DestroyRef.destroyed`, indisponível no Angular 18; corrigido com lifecycle existente e regressão validada.

Fluxo adicional aprovado em Chromium real contra aplicação Spring/Security/JWT reais e PostgreSQL 17 descartável com V1–V4, usando o harness backend aprovado sem modificar seus arquivos: login na tela existente, criação de configuração com matérias registradas, leitura atual, PUT, conclusão das sessões, sucessora automática, arquivamento confirmado, histórico, execuções e detalhe. As oito rotas foram observadas por HTTP. Assets e requisições externos foram bloqueados no navegador; o proxy temporário apontou apenas ao backend loopback. Zero erros JavaScript e zero overflow horizontal em 320, 768, 1024 e 1440 px; foco de formulário e navegação Tab verificados, screenshots inspecionadas em mobile/desktop. Sem conexões produtivas. Capturas, logs e fixtures operacionais ficam fora do repositório.

Limites: auditoria com leitor de tela/axe e navegadores diferentes de Chromium não executada. O fluxo real foi realizado por um script temporário de navegador e fixture Java externos ao repositório; a suíte versionada reproduz testes unitários/HTTP simulados, enquanto o E2E completo exige iniciar o harness descartável autorizado. As dependências travadas emitiram avisos de depreciação no npm ci; não houve atualização ou refatoração fora do escopo. A branch local existente partia de ff30dac8; os dois commits posteriores de origin/main foram preservados no remoto, sem modificar main ou incorporá-los silenciosamente à feature.

Registro histórico P3.1 — bloqueio de publicação posteriormente resolvido (ver encerramento P3): o conector GitHub confirmou permissão de usuário `push: true`, mas recusou a criação da árvore Git com HTTP 403 (Resource not accessible by integration). HTTPS Git local não tem credencial de escrita; a deploy key backend é restrita ao outro repositório e SSH pessoal padrão não autenticou. Commit local preparado para publicar somente em feature/study-cycle assim que a integração obtiver Contents: Read and write ou uma identidade Git colaboradora estiver disponível. Sem tokens versionados, publicação remota confirmada ou alteração de remotos. Keep-awake sleep:idle foi estabelecido com monitor de 300 segundos; uma sessão longa recebeu SIGTERM, a interrupção foi detectada e a proteção restabelecida antes da validação/publicação final. O inibidor temporário é liberado ao terminar.

## P3.2 — pré-validação integrada local

Autorização LOCAL_INTEGRATED_VALIDATION, base frontend `961e4920bac8ab3b8ba3c626cebab5ca9d5875f4`, backend aprovado `a5eb911248adf2028d1e550ff4409e5022fe176e`. Na ocasião da pré-validação, P3.1 permanecia sem publicação/aceite independente; esta execução **não aprova P3.1 nem P3.2**, não inicia P4 e não tenta autenticação ou publicação. Backend e dependências do projeto permanecem inalterados.

Achado confirmado: após falha de leitura, o botão Atualizar recuperava os dados, mas mantinha o alerta antigo. Reprodução Jasmine anterior à correção: 21 testes aprovados e um teste novo falhando. Correção em `src/app/features/dashboard/pages/ciclo/ciclo.component.ts` (`atualizar`) e binding em `ciclo.component.html`: a atualização explícita limpa feedback e seleção histórica antes de reler; a reconciliação automática após erro de escrita continua preservando a mensagem de erro. Regressões em `ciclo.component.spec.ts` também verificam limite 40/41 e erro de escrita após releitura.

Validação local: **24 Jasmine/Karma aprovados**, zero falhas, compilação TypeScript e build Angular de produção aprovados. Os 21 testes P3.1 foram preservados, sem somar execuções repetidas. Revisão do serviço/modelos confirmou os oito endpoints, payload sem ownership, JWT no interceptor existente, 204/null, precisão de quotas somente para exibição e nenhuma duplicação do alocador.

O runner versionado `scripts/validate-study-cycle-local.cjs` usa HTTP real através de proxy exclusivamente loopback para aplicação Spring real, JWT e PostgreSQL 17 descartável com V1–V4. Verifica: isolamento com 404 uniforme versus IDs inexistentes; 401 sem token e JWT realmente expirado assinado com chave **sintética do ambiente descartável**; code/details, payload inválido e 41 itens; PUT preservando o snapshot aberto; clique duplicado com uma única escrita; duas abas concluindo a última sessão com uma única sucessora; replay estrutural; cancelar/confirmar arquivo; 12 ciclos e 12 execuções para paginação real; exclusão de matéria após arquivo e referência nula; resposta real capturada/atrasada sem sobrescrever a seleção posterior. O navegador bloqueia destinos externos, e o runner rejeita URL de aplicação fora de loopback. Não substitui respostas por mocks nos cenários integrados; a barreira de atraso usa route.fetch contra o backend real.

Para repetir com ferramentas externas ao projeto (Playwright, axe-core e navegadores de teste), iniciar primeiro o backend/harness descartável autorizado e servir o build Angular com proxy local, depois:

```bash
CHROME_BIN=/caminho/do/chrome npm test -- --watch=false --browsers=ChromeHeadless
npm run build
./node_modules/.bin/tsc --noEmit -p tsconfig.app.json
# Fornecer a chave JWT exclusivamente sintética do harness no ambiente, sem versioná-la.
# NODE_PATH aponta para as ferramentas temporárias, não há nova dependência no package.json.
NODE_PATH=/caminho/das/ferramentas/node_modules \
ERANITOR_LOCAL_URL=http://127.0.0.1:14200 \
ERANITOR_CHROME_BIN=/caminho/do/chrome-headless-shell \
node scripts/validate-study-cycle-local.cjs
```

O runner exige `ERANITOR_TEST_JWT_KEY` previamente definido no ambiente do teste descartável, nunca uma chave produtiva. As fixtures Java/proxy de inicialização permanecem externas ao frontend e não alteram o backend; o comando do runner pressupõe que estejam ativos. Artefatos locais ficam em `/tmp/eranitor-p32-audit` por padrão. Falhas iniciais do runner foram de sincronização de fixture (segunda aba já autenticada, espera do modal e barreira sem limite); corrigidas no runner, sem atribuí-las ao produto. As esperas HTTP/barreiras agora têm limites.

Limitações: teste manual com leitor de tela e WebKit/Safari não executado; axe não substitui auditoria humana. Nenhuma nova regra de negócio, migração, dependência, credencial operacional ou URL produtiva foi adicionada. F-03 continua adiado, produção bloqueada; a publicação P3.1 estava pendente de acesso/decisão humana naquela ocasião, assim como o aceite independente. Evidência final de navegadores e cleanup registrada a seguir.

Resultado final P3.2_PREVALIDATION: **24 testes Jasmine/Karma**, zero falhas; TypeScript e build de produção aprovados. **Dois fluxos integrados completos**, Chromium e Firefox, passaram contra backend real/PostgreSQL 17: oito rotas, JWT expirado, ownership/404, code/details, substituição, sucessora única em duas abas, replay, arquivo, paginação real, nulls e resposta histórica real atrasada. O clique duplo síncrono produziu **uma escrita** em cada navegador. Zero erros JavaScript e zero overflow em 320/768/1024/1440 px nos dois navegadores. **Seis scans axe do módulo app-ciclo**, formulário/ativo/histórico em cada navegador, com zero violações WCAG A/AA reportadas; foco e Escape também verificados. Não equivale a certificação integral de acessibilidade do aplicativo.

Diff para revisão a partir de `961e4920`: `ciclo.component.ts` adiciona a atualização explícita; `ciclo.component.html` a conecta ao botão; `ciclo.component.spec.ts` acrescenta três regressões; `scripts/validate-study-cycle-local.cjs` conserva a auditoria integrada local reproduzível; este README registra evidências e limites. Nenhum arquivo backend foi alterado. Publicação/autenticação não tentadas nesta fase. Keep-awake temporário sleep:idle foi confirmado e monitorado a cada 300s, sem alteração permanente ou de screen locking, com liberação ao encerrar. Cleanup de containers e diff-check devem ser conferidos antes do commit local.

Conferência final: zero containers com a label do harness após shutdown; backend com working tree limpa e HEAD aprovado preservado; `git diff --check` e `node --check scripts/validate-study-cycle-local.cjs` aprovados. Alterações mantidas apenas em commit local de feature/study-cycle.

## P3.2 — remediação F-05 (2026-12-17)

Diretiva TARGETED_FRONTEND_REMEDIATION sobre `2cf1682f799016da5e4a2ef5682a9dcd583c862c`; backend aprovado `a5eb911248adf2028d1e550ff4409e5022fe176e`. A publicação anterior já contém P3.1 e a pré-validação local P3.2; na ocasião desta remediação, a aprovação independente de P3 ainda estava pendente. F-03 continua adiado; produção, merge, deploy e P4 não autorizados.

**F-05 reproduzida antes da correção:** três novas Jasmine falharam com 24 anteriores aprovadas: edição virou criação, criação virou substituição e rascunho de A foi enviado a B após refresh. O formulário agora captura intenção (criar/editar) e identidade original ao abrir. Releitura que muda a identidade fecha e descarta o rascunho com aviso, exigindo nova ação explícita. Salvar não escolhe POST/PUT pelo estado mutável da tela: usa a intenção capturada e verifica novamente a identidade por GET antes de escrever. Falha de leitura não autoriza escrita; falha de mutação reconcilia o estado e invalida o rascunho se o alvo mudou. Refresh da mesma identidade preserva a edição, mesmo com versão de configuração diferente, mantendo o last-write-wins ratificado.

Arquivamento captura a identidade e relê o ativo antes de abrir o diálogo e após a confirmação. Identidade, execução ou quantidade de pendentes diferentes cancelam a tentativa e exigem nova confirmação; não há DELETE automático de um ciclo substituto observado. O foco do formulário usa pós-renderização Angular (`afterNextRender`) em vez de timer: a integração Firefox revelou que o timer podia disparar antes de o campo existir.

**Limitação residual da API:** GETs de preflight não são precondições atômicas. POST protege criação concorrente pelo conflito de ativo; PUT e DELETE operam sobre `/atual` e não recebem ID/versão esperados. Uma troca não observada entre a última leitura e a transação de escrita ainda pode atingir o ativo encontrado pelo servidor. As guardas frontend detectam o que foi observado e reduzem a janela, mas não prometem identidade atômica ou controle otimista. Nenhuma alteração de contrato, comparação de versão ou mecanismo de concorrência novo foi introduzido.

### Runner: autorização descartável obrigatória

As instruções anteriores que exigiam somente loopback ficam substituídas: **loopback não prova que o backend é descartável**. `local-cycle-isolation.cjs` exige manifesto privado, do usuário atual, não simbólico e não expirado. Confere o backend limpo no commit aprovado; processo/classfile da fixture; Docker explicitamente local, PostgreSQL 17 em execução, label/token e binding loopback da autorização criada pelo PostgresHarness; processo/código SHA-256 do proxy; e prova de nonce do proxy para o destino aprovado. A chave JWT deve ser exclusivamente a do perfil de teste aprovado. Verificação ocorre antes do primeiro cadastro e antes de cada mutação, inclusive as emitidas pelo navegador. Redirecionamentos HTTP do runner são rejeitados e o navegador bloqueia origens fora da origem comprovada. Manifesto ausente/expirado, backend diferente ou prova divergente impedem mutações.

A fixture e o proxy são versionados **apenas como ferramentas de teste frontend**: `FrontendFixture.java` chama o PostgresHarness já aprovado, `start-local-cycle-fixture.py` compila contra o backend e cria a prova privada, e `local-cycle-proxy.py` fixa o destino loopback. Não há arquivo backend modificado, pacote novo ou alteração produtiva. Esses controles previnem apontamento acidental; não pretendem defender contra um usuário local hostil que controla o código e o daemon Docker. A autorização expira; se expirar, encerrar e recriar a fixture, nunca editar sua validade manualmente.

Reprodução (JDK21, Docker local e ferramentas temporárias Playwright/axe já disponíveis fora do projeto):

```bash
npm run build
# Terminal 1: iniciar somente o harness aprovado; Ctrl-C encerra proxy, aplicação e container.
python3 scripts/start-local-cycle-fixture.py --backend /caminho/para/Eranitor
# Terminal 2: usar ERANITOR_FIXTURE_MANIFEST impresso pelo launcher e a chave sintética do perfil test.
# Não publicar os arquivos privados nem valores de chave/nonce/autorização.
NODE_PATH=/caminho/das/ferramentas/node_modules \
ERANITOR_CHROME_BIN=/caminho/do/chrome-headless-shell \
node scripts/validate-study-cycle-local.cjs
CHROME_BIN=/caminho/do/chrome npm test -- --watch=false --browsers=ChromeHeadless
node --test scripts/local-cycle-isolation.test.cjs
./node_modules/.bin/tsc --noEmit -p tsconfig.app.json
```

`ERANITOR_FIXTURE_MANIFEST` e `ERANITOR_TEST_JWT_KEY` precisam estar definidos no ambiente do terminal 2. O proxy e o navegador são locais; não usar o proxy produtivo padrão. Logs, manifestos, autorizações e capturas ficam fora do repositório. A primeira tentativa Jasmine não encontrou o navegador temporário antigo; ele foi recriado. Uma integração intermediária revelou a corrida de foco no Firefox, corrigida e revalidada. Resultados finais e cleanup registrados a seguir.

Resultado final F-05: **35 Jasmine/Karma aprovados** (24 anteriores preservados + 11 regressões), **seis controles negativos Node** aprovados, zero falhas finais ou skips; TypeScript, build Angular de produção, sintaxe Node/Python e `git diff --check` aprovados. **Dois fluxos reais**, Chromium e Firefox, passaram nas oito rotas contra PostgreSQL 17 descartável: os três alvos de F-05, abertura explícita, reconciliação de mutação realmente falhada, edição legítima da mesma identidade/last-write-wins e troca antes/durante confirmação de arquivo. Preservados JWT expirado, ownership/404, duas abas/única sucessora, clique duplo, paginação e nulls. Seis scans axe do módulo (formulário/ativo/histórico em cada navegador) com zero violações; zero erros JavaScript ou overflow nas quatro larguras. Execuções repetidas não foram somadas aos totais.

Revisão de publicação restrita à remediação frontend, regressões, ferramentas descartáveis e README. Nenhum segredo, manifesto, log, captura, arquivo operacional sensível, dependência nova ou alteração backend versionado. O launcher foi encerrado com cleanup controlado; `docker ps -aq --filter label=com.eranitor.smoke` retornou zero containers. Backend permaneceu limpo em a5eb911; remoto frontend conferido contra 2cf1682f antes da publicação. Keep-awake sleep:idle confirmado e monitorado a cada 300s durante a execução, sem alterar locking ou política permanente, com liberação ao término. Remediação implementada/testada para revisão independente; não constitui aprovação automática de P3 nem avanço a P4. WebKit e leitor de tela manual permanecem fora da validação executada.

## Encerramento P3 — aprovação final independente (2026-12-17)

Fonte: diretiva humana FINAL_PHASE_CLOSURE / CLOSE_P3, repositório SaalgaDev/Eranitor-WEB, branch feature/study-cycle. O supervisor aprovou independentemente [ea176b2c57ea2bdc363ddba323de12630d3805f9](https://github.com/SaalgaDev/Eranitor-WEB/commit/ea176b2c57ea2bdc363ddba323de12630d3805f9), com referência backend [a5eb911248adf2028d1e550ff4409e5022fe176e](https://github.com/souzzdev/Eranitor/commit/a5eb911248adf2028d1e550ff4409e5022fe176e).

Decisão final: **P1 COMPLETED, P2 COMPLETED, P3.1 APPROVED, P3.2 APPROVED e P3 COMPLETED**. F-01 RESOLVED, F-02 CLOSED, F-03 DEFERRED, F-04 RESOLVED e F-05 RESOLVED. Esta aprovação recebida é distinta das revisões próprias registradas anteriormente.

Evidência final aceita e preservada: **35 testes Jasmine e seis controles de isolamento**, zero falhas reportadas; **oito endpoints integrados**, fluxos reais em **Chromium e Firefox**, **seis scans axe sem violações detectadas**, compilação TypeScript e build de produção aprovados. Não se somam testes aninhados ou execuções repetidas. Nenhuma regressão foi reexecutada para este encerramento exclusivamente documental.

A implementação completa já foi publicada em feature/study-cycle: publicação inicial de 961e4920, avanço fast-forward para 2cf1682f e remediação F-05 em ea176b2c. Os relatos anteriores de impedimento de autenticação, publicação apenas local e aceite pendente descrevem a situação em suas respectivas etapas; ficam superados pela publicação confirmada e pela decisão final acima, sem apagar seu histórico. O diff deste encerramento altera somente o README, sem implementação ou backend.

**Limitações preservadas:** leituras de preflight não são precondições atômicas; uma troca não observada entre o último GET e PUT/DELETE em `/atual` ainda pode atingir o ativo encontrado pelo servidor. Intenção e identidade observadas são verificadas no frontend, mantendo o contrato last-write-wins; não há controle otimista ou garantia nova de identidade atômica. WebKit/Safari e teste manual com leitor de tela não foram executados; axe não substitui auditoria humana. Os controles do runner protegem contra apontamento acidental, não contra um usuário local hostil com controle do código/daemon Docker. F-03 permanece adiado.

**Adoção produtiva BLOCKED.** O encerramento P3 não abre os gates operacionais do backend nem autoriza conexão produtiva, migrations, frontend em produção, main, merge ou deploy. Permanecem autorização específica, backup/restauração real, equivalência de catálogo/baseline e conferência efetiva de ACLs/configuração do destino, conforme o checklist backend aprovado. Não há avanço automático à P4.

Publicação documental autorizada restrita à branch feature/study-cycle, após `git diff --check` e conferência de que somente documentação mudou. Proteção temporária sleep:idle mantida, com monitoramento de 300 segundos e liberação ao término, sem modificar políticas permanentes ou screen locking.
