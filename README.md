# Azeitona Assistant

Protótipo de uma aplicação de assistente pessoal e calendário pessoal, com foco na organização do dia a dia: lista de compras, tarefas domésticas, exercício físico, preparação de refeições e acompanhamento de calorias. A Azeitona funciona como a assistente pessoal da aplicação.

## Funcionalidades implementadas

- Design "Tartaruga" com modo claro, escuro e automático (Definições › Aparência); referência visual em `docs/mockups/`
- Mascote Azeitona com uma pose por menu (`public/mascot/`)
- Modo descanso que silencia as notificações durante a noite

- Painel inicial com o progresso do dia por área (tarefas, refeições, calorias, treino e compras) e percentagem global
- Lembretes do dia ordenados por hora, com o próximo compromisso, itens em atraso e conclusão de tarefas no próprio painel
- Avisos de tarefas em atraso, compras pendentes e próximo compromisso, com atalho para cada área
- Pré-visualização do que está planeado para amanhã
- Definições de perfil com nome e objetivo diário de calorias
- Preferência persistente para ativar lembretes e notificações
- Preferência de horário para o resumo diário
- Agenda unificada com calendário semanal em grelha horária (estilo Google Calendar) e submenu de tarefas
- Organizações partilhadas (ex.: Casa) criadas nas Definições, com entrada por código e tarefas sincronizadas entre membros
- Agenda na segunda posição do menu principal
- Filtros de tarefas: Todas, Pessoal e cada organização
- Classificação de tarefas como pessoais ou de uma organização
- Submenus internos da Agenda: Calendário e Tarefas
- Vista semanal com as tarefas que têm hora definida, com duração e criação ao tocar numa hora livre
- Etiquetas Pessoal ou nome da organização nas tarefas
- Vista mensal com navegação entre meses e seleção de dias
- Indicadores na vista mensal para dias com eventos, refeições, tarefas ou treinos
- Criação de eventos no calendário com título, tipo e hora
- Edição e eliminação de eventos personalizados no calendário
- Eventos personalizados com repetição semanal
- Eventos personalizados com repetição mensal
- Notificações do browser para eventos com hora definida
- Eventos personalizados associados a datas reais
- Navegação entre as áreas principais da aplicação
- Gestão de tarefas integrada na Agenda, incluindo conclusão e criação de novas tarefas
- Edição do título e descrição das tarefas na Agenda
- Persistência local e sincronização Firebase de tarefas, compras, refeições e plano de exercícios
- Registo manual de refeições com total diário de calorias que reinicia todos os dias
- Registo de calorias com tipo de refeição, dose e remoção de entradas
- Estimativa de calorias e macronutrientes por alimento e dose em gramas
- Tabela nutricional com cerca de 40 alimentos comuns (kcal, proteína, hidratos e gordura) e conversão de unidades caseiras
- Cálculo nutricional por receita: calorias e macros por dose a partir dos ingredientes
- Análise de refeições por fotografia com Claude: alimentos, doses, calorias e macros estimados
- Painel de tendências com evolução do peso, macronutrientes e consistência calórica
- Seleção ou captura de fotografias de refeições com pré-visualização
- Área de Alimentação com:
    - Lista de refeições preparadas e planeadas para a semana
    - Criação e edição de receitas com ingredientes, quantidades, unidades e número de doses
    - Calorias e macronutrientes por dose em cada refeição, com detalhe por ingrediente
    - Registo de uma dose da receita no contador de calorias
    - Contador visual de calorias e macronutrientes do dia, com objetivos calculados a partir do objetivo calórico
    - Lista de compras organizada por categorias
    - Geração automática de ingredientes a partir das refeições planeadas
    - Ajuste das quantidades ao número de doses
    - Marcação de itens comprados e adição de novos itens
    - Análise de refeições por fotografia, com escolha dos alimentos a registar
- Área de Exercício com:
    - Treino atual com estado de início/em curso
    - Plano semanal de treinos editável
    - Histórico de treinos apresentado visualmente
    - Edição do nome, descrição e duração dos treinos semanais
    - Cronómetro de treino com pausa e reinício
    - Temporizador de descanso de 60 segundos
    - Registo persistente de cargas e repetições
- Área de Emprego (desativada por agora; ativa-se em `lib/features.js`) com:
    - Três pesquisas configuráveis no código
    - Três abas separadas para cada pesquisa
    - Links para pesquisas no LinkedIn, Indeed e Net-Empregos
    - Camada preparada para receber resultados de uma API de emprego
- Mascote Azeitona com poses e mensagens diferentes em cada área
- Interface adaptada a dispositivos móveis
- Base PWA instalável com manifest e service worker
- Sincronização local-first com estado pendente e nova tentativa após reconexão
- Resumo diário com tarefas pendentes, refeição seguinte e tempo de treino planeado
- Conteúdo em português de Portugal

## Tecnologias

- React 19
- Vite
- Tailwind CSS 3
- Lucide React
- Claude API (`@anthropic-ai/sdk`) num pequeno servidor Node para a análise de fotografias
- JavaScript

## Instalação

É necessário ter Node.js e npm instalados.

```bash
npm install
```

## Configuração do Firebase

O projeto usa Firebase Authentication anónima e Cloud Firestore para sincronizar tarefas, compras, refeições, calorias e treinos. Os dados continuam disponíveis no `localStorage` quando o Firebase está temporariamente indisponível.

1. Cria um ficheiro `.env` a partir de `.env.example`.
2. Preenche os valores da aplicação Web Firebase.
3. No Firebase Console, ativa o fornecedor **Anonymous** em Authentication.
4. Cria uma base de dados Cloud Firestore.
5. Publica as regras presentes em `firestore.rules`.

Os dados pessoais ficam em `users/{userId}/data/{chave}` (tarefas, compras, refeições, calorias, treinos, eventos, perfil, etc.).

As organizações ficam em `organizations/{código}`, com a lista `members`, e as tarefas partilhadas em `organizations/{código}/tasks/{tarefaId}`. Só os membros conseguem ler e escrever essas tarefas. Sempre que `firestore.rules` mudar, volta a publicar as regras no Firebase Console.

O Firebase só é inicializado quando todas as variáveis necessárias de `.env` estão preenchidas. Nunca coloques o conteúdo de `.env` no controlo de versões.

## Análise de refeições por fotografia

A análise por fotografia usa o modelo Claude através de um pequeno servidor Node em `server/`. A chave da API fica apenas no servidor e nunca é enviada para o browser.

1. Acrescenta ao `.env` a chave `ANTHROPIC_API_KEY` (sem o prefixo `VITE_`).
2. Num terminal, inicia o servidor:

   ```bash
   npm run server
   ```

3. Noutro terminal, corre `npm run dev` ou `npm run preview`. O Vite encaminha os pedidos `/api` para o servidor em `http://127.0.0.1:8787`.

O browser reduz a fotografia para 1280 px antes de a enviar. Quando o Firebase está configurado, cada pedido leva o token de sessão do Firebase e o servidor recusa pedidos sem sessão válida. Em produção, publica o servidor (por exemplo, Cloud Run ou Render), define `ALLOWED_ORIGIN` com o domínio da aplicação e indica o endereço em `VITE_MEAL_ANALYSIS_API_URL`.

## Pesquisa de emprego

> A área de Emprego está desativada e não aparece no menu. Para a voltar a mostrar, muda `emprego` para `true` em `lib/features.js`.

As três pesquisas estão definidas em `lib/api/job-search-config.js`. Para obter ofertas individuais dentro da aplicação, configura `VITE_JOB_SEARCH_API_URL` no ficheiro `.env` com um endpoint autorizado que aceite um pedido `POST` no formato `{ searches }` e devolva uma lista de pesquisas com resultados.

Sem esse endpoint, a aplicação continua funcional e apresenta links para pesquisar diretamente no LinkedIn, Indeed e Net-Empregos. A pesquisa direta no browser não faz scraping dos sites externos, devido a limitações de CORS e às regras de utilização desses serviços.

## Desenvolvimento

Para iniciar o servidor local:

```bash
npm run dev
```

Depois, abre o endereço apresentado pelo Vite, normalmente:

```text
http://localhost:5173/
```

## Build de produção

```bash
npm run build
```

Para pré-visualizar o build:

```bash
npm run preview
```

## Estrutura principal

```text
src/                  Entrada React (main.jsx), navegação (App.jsx) e estilos/tema (style.css)
components/
  layout/             Barra de navegação e cabeçalho dos ecrãs
  ui/                 Peças comuns: cartões, chips, painel, seletor, interruptor, anel, mascote
  inicio/             Ecrã Início
  agenda/             Agenda: semana, mês, tarefas e formulário de tarefa/evento
  alimentacao/        Compras, Receitas, Refeições, Calorias e Análise de foto
  exercicio/          Ecrã Exercício
  definicoes/         Definições e organizações
  emprego/            Emprego (desativado em lib/features.js)
lib/
  firebase/           Firebase, autenticação, organizações e notificações push (por ligar)
  api/                Pedidos a serviços externos: análise de fotografias e emprego
  data/               Dados iniciais
  hooks/              Persistência local/Firebase, tarefas, calorias, organizações e tema
  utils/              Datas e identificadores
  *.js                Lógica da app: agenda, tarefas, nutrição, compras, modo descanso
server/               Servidor Node da análise de fotografias (Claude API)
public/               Mascote, ícone, manifest e service worker
docs/                 Mockups do design e notas de melhorias
lixo/                 Ficheiros antigos que já não são usados (guardados, não apagados)
```

## Imagens da mascote

As poses da Azeitona estão em `public/mascot/`, uma por menu: `inicio`, `agenda`, `tarefas`, `compras`, `receitas`, `refeicoes`, `calorias`, `analise`, `exercicio` e `definicoes` (`.png`). A pose `dormir.png` ainda é a ilustração antiga (falta gerar a nova). O componente que as usa é `components/ui/mascot.jsx`.

## O que falta implementar

- Integrar Firebase Cloud Messaging para envio real de notificações em segundo plano; a base usa `VITE_FIREBASE_VAPID_KEY`
- Melhorar a persistência e a sincronização dos registos com o Firebase
- Permitir editar o conteúdo e os detalhes das compras
- Publicar o servidor de análise de fotografias num ambiente de produção
- Melhorar a geração de listas de compras com receitas e doses mais detalhadas
- Gerar automaticamente listas de compras a partir dos planos de refeição e das doses
- Adicionar gráficos de histórico de peso, macronutrientes e consistência calórica
- Criar agendamento de tarefas domésticas recorrentes
- Melhorar o cronómetro com exercícios e intervalos configuráveis
- Adicionar um planeador de `meal prep` com instruções passo a passo
- Criar substituição de ingredientes com recalculo nutricional
- Adicionar rastreio de água, hábitos e lembretes configuráveis
- Melhorar a resolução de conflitos e testar sincronização local-first em vários dispositivos
- Adicionar preferências avançadas ao perfil
- Criar testes para os principais fluxos

## Funcionalidades previstas

As funcionalidades seguintes fazem parte da visão futura do projeto. Algumas estão resumidas na lista acima e serão detalhadas à medida que forem desenvolvidas.

### Gestão inteligente da despensa e validades

Registo dos ingredientes disponíveis em casa, com alertas automáticos para produtos próximos da data de validade e integração direta com a lista de compras.

### Gerador automático de listas de compras

Conversão do plano semanal de refeições nos ingredientes necessários, ajustados às doses previstas.

### Análise do histórico e tendências nutricionais

Painel visual inicial com gráficos de evolução do peso, macronutrientes acumulados e consistência diária no consumo de calorias. Falta ligá-lo a históricos reais introduzidos pelo utilizador.

### Agendamento inteligente de tarefas domésticas recorrentes

Distribuição equilibrada de tarefas periódicas, como lavar cortinas ou limpar o filtro da máquina, ao longo do calendário.

### Cronómetro e guia interativo de treinos

Interface para executar treinos em tempo real, com tempos de descanso programados e registo automático de cargas e repetições.

### Planeador de preparação de refeições

Módulo de `meal prep` para preparação em lote, especialmente ao fim de semana, organizando a ordem das receitas para melhorar a eficiência na cozinha.

### Calculador de substituição de ingredientes

Sugestões de substituição com base nas restrições do utilizador ou nos ingredientes disponíveis, com recalculo do valor nutricional.

### Rastreio de consumo de água e hábitos diários

Registo rápido de hidratação e hábitos como tomar vitaminas ou fazer alongamentos, com lembretes configuráveis.

### Modo offline e sincronização local-first

Funcionamento offline através de uma PWA, permitindo consultar e atualizar a lista de compras mesmo sem ligação à internet, com sincronização posterior.

### Resumo diário inteligente e previsão de tempo disponível

Resumo matinal que cruza tarefas pendentes, refeição seguinte e duração prevista do treino. Falta acrescentar durações detalhadas de tarefas e refeições.

## Estado do projeto

Este projeto é atualmente um protótipo. Os dados iniciais são definidos em `lib/data/azeitona-data.js`. Tarefas, compras, refeições, calorias e o plano de exercícios já são persistidos localmente e podem ser sincronizados com o Firebase quando este estiver configurado. Ficheiros antigos ou sem utilização são mantidos em `lixo/` para referência.
