# Melhorias do projeto Azeitona Assistant

Lista de possíveis melhorias identificadas numa análise ao código (outubro de 2026). Está organizada por prioridade: primeiro os erros que afetam o funcionamento atual, depois a arquitetura, a experiência de utilização e as novas funcionalidades.

Legenda de esforço: 🟢 pequeno · 🟡 médio · 🔴 grande

> Atualizado depois do redesign "Tartaruga" (outubro de 2026): os pontos já resolvidos estão marcados com ✅. Também já existem: modo escuro, histórico de treinos a partir das séries registadas, apagar tarefas, adicionar itens às compras com nome, e as imagens da mascote otimizadas (150–225 KB cada, em vez de 4 MB).

---

## 1. Erros a corrigir (prioridade alta)

### ✅ 1.1 O anel de calorias não aparece — resolvido 🟢
Em [calorie-ring.jsx](../components/ui/calorie-ring.jsx) as cores usam `var(--color-beige)` e `var(--color-olive)`, mas estas variáveis não existem: o Tailwind 3 não as cria e o [style.css](../src/style.css) só define `--app-*`. Como a variável é inválida, o `stroke` fica sem cor e o anel não se vê.
- Usar `var(--app-olive)` e definir `--app-beige`, ou usar classes Tailwind (`stroke-olive`, `stroke-beige`).

### ✅ 1.2 As datas ficam um dia atrasadas (fuso horário) — resolvido 🟢
Em vários pontos usa-se `date.toISOString().slice(0, 10)`, que devolve a data em UTC. Em Portugal, durante a hora de verão (UTC+1), `new Date(2026, 9, 5)` (meia-noite local) dá `"2026-10-04"`.
- Afeta a seleção de dias na vista mensal e semanal, a data dos eventos e as notificações em [calendario-screen.jsx](../components/agenda/agenda-screen.jsx).
- Criar uma função `toDateKey(date)` em `lib/utils/dates.js` com `getFullYear()`, `getMonth()` e `getDate()`, e usá-la em todo o lado.

### ✅ 1.3 As refeições de outros dias não aparecem na Agenda — resolvido 🟢
As refeições guardam o dia como `"Terça"`, `"Quinta"` e `"Sábado"`, mas a Agenda filtra por `"Ter"`, `"Qui"` e `"Sáb"` (`meal.day === selectedLabel`). Só as refeições de `"Hoje"` aparecem.
- Uniformizar os dias num único formato em todo o projeto. O ideal é usar datas reais (ver 2.3).

### 1.4 Os dados do mesmo tipo não estão partilhados entre ecrãs 🟡
Cada chamada a `useFirebaseStorage("meals", …)` cria um estado próprio. Por exemplo, as Definições alteram o objetivo de calorias numa cópia, e o Início e a Alimentação só veem a alteração depois de voltarem a montar e lerem o `localStorage`. Cada instância também faz o seu próprio `getDoc` e `setDoc`, o que multiplica pedidos e escritas ao Firestore.
- Criar um contexto (`DataProvider`) ou uma store simples (Zustand ou `useSyncExternalStore`) com uma única fonte de verdade por chave.

### 1.5 A sincronização pode apagar alterações feitas offline 🟡
Em [use-firebase-storage.js](../lib/hooks/use-firebase-storage.js), ao arrancar, o valor remoto substitui sempre o local, mesmo que o local seja mais recente (por exemplo, alterações feitas sem rede antes de fechar a aplicação). Já se guarda o `updatedAt`, mas não é usado.
- Comparar o `updatedAt` local com o remoto antes de substituir.
- Usar `onSnapshot` em vez de `getDoc` para receber alterações de outros dispositivos em tempo real.
- Ativar a persistência offline nativa do Firestore (`persistentLocalCache`), que já trata da fila de escritas pendentes.
- Aplicar *debounce* às escritas: hoje cada tecla num formulário que altere o estado sincronizado gera um `setDoc`.

### ✅ 1.6 As calorias nunca reiniciam — resolvido 🟢
`calories.entries` não tem data, por isso o total "diário" acumula para sempre.
- Guardar `date` em cada registo e filtrar pelo dia atual. Isto também permite gerar o histórico nutricional real (ver 4.2).

### ✅ 1.7 "Hoje" e "Amanhã" são texto fixo — resolvido 🟡
As tarefas e as refeições usam `day: "Hoje"`. Uma tarefa criada para "Hoje" continua a ser de "Hoje" no dia seguinte e nos seguintes.
- Guardar sempre uma data (`YYYY-MM-DD`) e calcular "Hoje" e "Amanhã" só na apresentação.

### 1.8 O cronómetro perde-se ao mudar de separador 🟢
Em [exercicio-screen.jsx](../components/exercicio/exercicio-screen.jsx), `elapsed` e `started` são estado local. Ao mudar para outro ecrã, o componente é desmontado e o treino volta a zero.
- Guardar a hora de início (`startedAt`) e calcular o tempo decorrido a partir dela. Assim o valor sobrevive à navegação e não acumula desvios do `setInterval`.

### ✅ 1.9 Os indicadores da vista mensal estão quase sempre ativos — resolvido 🟢
`hasEventsOnMonthDay` marca todos os dias da semana que têm um treino no plano, o que põe um ponto em quase todos os dias do mês. Também ignora os eventos personalizados com data concreta (`event.date`).
- Usar a mesma lógica de filtragem do `useMemo` de `events`, extraída para uma função reutilizável.

### 1.10 Divisões por zero e listas vazias 🟢
- `CalorieRing`: se `goal` for `0`, `consumed / goal` dá `Infinity` ou `NaN`.
- `CaloriesSection`: com `nutritionHistory` vazio, `Math.max()` dá `-Infinity` e a média de proteína dá `NaN`.
- `ExercicioScreen`: a duração é texto livre (`"30 min"`) convertido com `parseInt`. Seria melhor guardar minutos como número.

### ✅ 1.11 Botões sem ação — resolvido 🟢
- O botão "Mais opções" (⋮) em [screen-header.jsx](../components/layout/screen-header.jsx) não faz nada. Ligá-lo a um menu ou removê-lo.
- O botão "Adicionar item" das compras cria sempre um "Novo Item" a 0,00 € que não se pode editar nem apagar.

---

## 2. Arquitetura e qualidade de código

### 2.1 Controlo de versões 🟢
A pasta do projeto **não é um repositório Git**. É a melhoria mais importante para não perder trabalho.
- `git init`, primeiro commit e repositório remoto privado (GitHub ou GitLab).
- O `.gitignore` já exclui o `.env` e o `dist/`, o que está correto.

### ✅ 2.2 Dividir componentes grandes — resolvido 🟡
[calendario-screen.jsx](../components/agenda/agenda-screen.jsx) (~27 KB) e [alimentacao-screen.jsx](../components/alimentacao/alimentacao-screen.jsx) (~25 KB) têm dezenas de `useState` e linhas JSX muito longas.
- Extrair componentes reutilizáveis: `Card`, `SegmentedControl` (as abas repetem-se em 4 ecrãs), `TextInput`, `Select`, `PrimaryButton`, `EditForm`.
- Separar o calendário em `WeekView`, `MonthView`, `DayAgenda`, `TaskList` e `EventForm`.
- Juntar os formulários de edição num único objeto de estado ou usar `useReducer`.

### 2.3 Modelo de dados consistente 🟡
- Datas reais em vez de rótulos ("Hoje", "Ter", "Terça").
- Duração em minutos (número), preço em cêntimos (número) formatado com `Intl.NumberFormat("pt-PT", { style: "currency", currency: "EUR" })`.
- Quantidade e unidade separadas na despensa e nas compras, como já acontece nos ingredientes das refeições.
- IDs com `crypto.randomUUID()` em vez de `Date.now()`.
- Adicionar um campo `schemaVersion` e uma pequena função de migração para os dados já guardados no `localStorage` e no Firestore.

### 2.4 Ferramentas de qualidade 🟢
- ESLint (com `eslint-plugin-react-hooks`) e Prettier, com scripts `lint` e `format` no `package.json`.
- Considerar a migração gradual para TypeScript ou, pelo menos, JSDoc com `// @ts-check` nos ficheiros de `lib/`.

### 2.5 Testes 🟡
Não existem testes.
- Vitest e React Testing Library.
- Começar pelas funções puras: geração da lista de compras, estimativa de calorias, filtragem de eventos por dia, recorrências semanais e mensais, e funções de datas.
- Depois, testes dos fluxos principais (criar tarefa, registar refeição, marcar compra).

### 2.6 Limpeza 🟢
- Apagar a pasta `lixo/` (ou deixá-la apenas no histórico do Git). Contém ficheiros antigos, incluindo uma chave Firebase escrita diretamente em `lixo/src/firebase.js`.
- Corrigir os dados iniciais: "Pão alentejano · 2 g", "Azeite" duplicado em duas categorias, azeite a 50 €, macronutrientes fixos (250 g de proteína).
- Atualizar o README: diz que os dados ficam só em `tasks` e `shopping`, mas hoje há também `meals`, `calories`, `pantry`, `workouts`, `profile`, `calendar-events`, entre outros.

---

## 3. Desempenho e PWA

### 3.1 Imagens demasiado pesadas 🟢
`public/mascot/exercicio.png` tem **~4 MB**, e as outras imagens da mascote têm 220–310 KB cada.
- Converter para WebP ou AVIF e redimensionar para o tamanho real de apresentação (cerca de 160×160 px em ecrãs 2x). Deve ficar abaixo de 20 KB cada.
- Adicionar `loading="lazy"` e `width`/`height` às imagens.

### 3.2 Bundle JavaScript grande 🟢
O `dist/assets/index-*.js` tem **~837 KB** num único ficheiro, sobretudo por causa do Firebase.
- Carregar cada ecrã com `React.lazy` e `Suspense`.
- Importar `firebase/messaging` apenas quando o utilizador ativa as notificações (*dynamic import*).
- Configurar `build.rollupOptions.output.manualChunks` para separar o Firebase.

### 3.3 Service worker 🟡
O [sw.js](../public/sw.js) atual é *network-first* para tudo, guarda qualquer resposta (incluindo erros) e o nome da cache nunca muda.
- Usar `vite-plugin-pwa` (Workbox): gera o *precache* com os ficheiros com *hash* do build, faz a versão automática e permite mostrar "Nova versão disponível — atualizar".
- Estratégia *cache-first* para imagens e *stale-while-revalidate* para o resto.

### 3.4 Manifesto e instalação 🟢
- Adicionar ícones PNG de 192×192 e 512×512 e um ícone `maskable` próprio. Muitos dispositivos Android e iOS não aceitam só SVG.
- Adicionar `apple-touch-icon` e as meta tags para iOS no [index.html](../index.html).

---

## 4. Funcionalidades e dados reais

### 4.1 Notificações que funcionam fora da Agenda 🟡
As notificações dos eventos só são verificadas enquanto o ecrã da Agenda está aberto, porque o `setInterval` está dentro do componente.
- Mover a verificação para um hook global no `App`.
- Para notificações com a aplicação fechada: FCM com Cloud Functions agendadas (já está previsto nas tarefas).
- Usar a preferência `notificationsEnabled` e a hora do resumo diário das Definições, que hoje são guardadas mas não usadas.
- Limpar as chaves `azeitona-notified-*` antigas do `localStorage`, que se acumulam indefinidamente.

### 4.2 Históricos reais 🟡
São dados fixos no código: o histórico de treinos (`history` em [exercicio-screen.jsx](../components/exercicio/exercicio-screen.jsx)), o histórico nutricional, os macronutrientes e o treino "Força e mobilidade".
- Gerar o histórico de treinos a partir de `workout-sessions` e dos treinos concluídos.
- Calcular os macronutrientes a partir dos registos de refeições (acrescentar proteína, hidratos e gordura à tabela `foodCalories`).
- Permitir registar o peso diário.

### 4.3 Lista de compras completa 🟢
- Formulário para nome, quantidade, categoria e preço.
- Editar, apagar e reordenar itens.
- Total estimado e total dos itens marcados.
- Botão "Limpar comprados" e opção para mover os itens comprados para a despensa.

### 4.4 Tarefas 🟢
- Apagar tarefas (hoje só é possível editar).
- Prioridade, duração estimada e recorrência (diária, semanal, mensal), reutilizando a lógica dos eventos.
- Ordenar por hora e esconder ou agrupar as concluídas.

### ✅ 4.5 Casa partilhada — resolvido 🔴
O "Código da casa" (`householdId`) é guardado nas Definições, mas não é usado em mais lado nenhum, e as [firestore.rules](../firestore.rules) só permitem acesso a `users/{uid}`.
- Coleção `households/{id}` com uma lista `members` e regras que verificam `request.auth.uid in resource.data.members`.
- Convite por código ou link, em vez de um texto livre que qualquer pessoa pode adivinhar.

### 4.6 Conta de utilizador 🟡
Com autenticação anónima, se o utilizador limpar os dados do browser ou mudar de dispositivo, perde o acesso aos dados.
- Permitir associar a conta anónima a Google ou email (`linkWithCredential`) sem perder os dados.
- Opção de exportar e importar os dados em JSON.

### 4.7 Emprego 🟡
- Permitir criar e editar as pesquisas na própria aplicação (guardadas no Firestore) em vez de estarem fixas em [job-search-config.js](../lib/api/job-search-config.js).
- Registo de candidaturas: empresa, data, estado (enviada, entrevista, recusada) e lembretes de *follow-up* na Agenda.

### 4.8 Ideias novas
- Registo de água e hábitos (já previsto), com botão rápido no Início.
- Integração de receitas: ao planear uma refeição, escolher uma receita com ingredientes e valores nutricionais.
- Modo escuro com a paleta oliva.
- Pesquisa global (tarefas, eventos, compras).
- Widget "Agora" no Início com o próximo compromisso real da Agenda.

---

## 5. Experiência de utilização e acessibilidade

- **Saudação dinâmica**: "Bom dia", "Boa tarde" ou "Boa noite" consoante a hora. 🟢
- **Início mais limpo**: existem duas mascotes seguidas (dica e dormir) e um cartão de logótipo grande. Reduzir para dar mais espaço ao resumo real. 🟢
- **Formulário de eventos**: está na aba "Tarefas" mas cria eventos do calendário, o que confunde. Movê-lo para a aba "Calendário" ou para um botão "+". A linha com 5 campos lado a lado (tipo, repetição, data, hora, botão) não cabe em ecrãs de 360 px. 🟢
- **Feedback**: confirmação ao apagar (ou opção "Anular"), *toasts* ao guardar e indicador visível do estado de sincronização (`syncStatus` já existe, mas não é mostrado). 🟢
- **Navegação**: o botão "Voltar" vai sempre para o Início, mesmo com a barra inferior presente. Considerar remover ou usar o histórico do browser (`history.pushState`) para o botão "voltar" do Android funcionar. 🟡
- **Acessibilidade**: 🟢
  - Texto de 10–11 px e cores com opacidade baixa (`text-olive-dark/55`) podem não cumprir o contraste WCAG AA.
  - As abas com `role="tab"` não têm `role="tabpanel"` nem navegação por setas.
  - O `Mascot` clicável deve responder também à tecla Espaço, ou ser um `<button>`.
  - O `alt="Azeitona"` repetido em todas as mascotes: usar `alt=""` quando a imagem é decorativa.
- **Validação de formulários**: mostrar mensagens de erro em vez de ignorar o envio em silêncio. 🟢

---

## 6. Segurança e produção

- Rever as [firestore.rules](../firestore.rules): limitar o tamanho e o formato dos documentos (`request.resource.data.keys()`), já que cada documento guarda listas inteiras e tem o limite de 1 MB. 🟢
- Ativar o **Firebase App Check** para impedir o uso da configuração pública por outras aplicações. 🟢
- Restringir a API key do Firebase aos domínios da aplicação na Google Cloud Console. 🟢
- O endpoint `VITE_JOB_SEARCH_API_URL` fica visível no código do cliente: proteger o backend com o token do Firebase Auth. 🟢
- Publicar no Firebase Hosting (ou Vercel/Netlify) com um pipeline de CI (GitHub Actions) que faça `lint`, testes e `build` em cada *push*. 🟡

---

## Sugestão de ordem de trabalho

1. `git init` e primeiro commit (2.1).
2. Correções rápidas: anel de calorias, datas UTC, dias das refeições, botões sem ação (1.1, 1.2, 1.3, 1.11).
3. Otimizar as imagens da mascote (3.1).
4. Estado partilhado e sincronização segura (1.4, 1.5).
5. Modelo de dados com datas reais e calorias por dia (1.6, 1.7, 2.3).
6. Testes para a lógica de datas e da lista de compras (2.5).
7. Divisão dos componentes grandes (2.2) e novas funcionalidades.
