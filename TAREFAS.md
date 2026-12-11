# Tarefas do projeto Azeitona Assistant

## Dashboard e mascote

- ✅ Criar o dashboard inicial com lembretes e resumo diário
- ✅ Ligar o dashboard à próxima refeição real
- ✅ Ligar o dashboard à tarefa principal real
- ✅ Criar o resumo diário com tarefas pendentes, refeição seguinte e treino planeado
- ✅ Criar o componente reutilizável da mascote Azeitona
- ✅ Integrar as sete poses da Azeitona
- ✅ Adicionar mensagens da mascote aos diferentes ecrãs
- ✅ Criar definições de perfil com nome e objetivo diário de calorias
- ✅ Adicionar preferência de notificações e horário do resumo diário
- ✅ Transformar o Início num painel de progresso do dia por área (tarefas, refeições, calorias, treino, compras)
- ✅ Mostrar no Início os lembretes planeados para hoje, com o próximo compromisso e itens em atraso
- ✅ Mostrar avisos de tarefas em atraso, produtos a expirar e compras pendentes
- ✅ Concluir tarefas diretamente a partir do Início
- ✅ Mostrar uma pré-visualização do dia seguinte
- Adicionar preferências avançadas ao perfil

## Redesign "Tartaruga"

- ✅ Criar 5 propostas de design e escolher a direção "Tartaruga" (modo claro e escuro)
- ✅ Desenhar as mockups de todos os ecrãs (`docs/mockups/`)
- ✅ Criar a nova mascote com uma pose por menu (`public/mascot/`)
- ✅ Tema com variáveis CSS, modo claro/escuro/automático e fontes Bricolage Grotesque + Manrope
- ✅ Escolha de aparência nas Definições
- ✅ Nova barra de navegação com 4 separadores (Início, Agenda, Comida, Treino)
- ✅ Novo cabeçalho dos ecrãs e seletor de secções
- ✅ Alimentação: ordem Compras, Refeições, Receitas, Calorias (alterada na sessão 04)
- ✅ Nova secção Refeições com o plano por dia
- ✅ Remover a Despensa e a sua lógica
- ✅ Refazer o Início segundo a mockup
- ✅ Refazer a Agenda (Semana, Mês, Tarefas, Nova tarefa) segundo a mockup
- ✅ Refazer Compras, Receitas, Refeições e Calorias segundo a mockup
- ✅ Refazer a Análise de foto segundo a mockup
- ✅ Refazer o Exercício segundo a mockup
- ✅ Refazer as Definições segundo a mockup
- ✅ Modo descanso real (silencia notificações da Agenda; horário nas Definições)
- ✅ Lembrete opcional 15 minutos antes de tarefas e eventos
- ✅ Sugestão da Azeitona para marcar compras num bloco livre de 2 h (sem mostrar horas livres)
- ✅ Sugestão da Azeitona para reagendar tarefas em atraso
- ✅ Histórico de treinos a partir das séries registadas (em vez de dados fixos)
- Gerar e integrar a pose da mascote a dormir (cartão "Modo descanso")
- ✅ Ecrã de login com a mascote (desenhado no Claude Design)
- ✅ Ícone da app com o busto da Azeitona (normal, maskable, iOS e favicon)
- Guardar o tempo de preparação das receitas (para o filtro "Rápidas")

## Agenda

- ✅ Unificar os menus Calendário e Tarefas numa Agenda
- ✅ Mover a Agenda para a segunda posição do menu
- ✅ Criar submenus Calendário e Tarefas dentro da Agenda
- ✅ Classificar tarefas como pessoais ou de uma organização
- ✅ Filtrar tarefas por Todas, Pessoal e cada organização
- ✅ Criar tarefas com dia e hora para aparecerem no calendário semanal
- ✅ Mostrar a etiqueta Pessoal ou o nome da organização nas tarefas
- ✅ Criar uma agenda semanal
- ✅ Criar uma vista mensal com navegação entre meses
- ✅ Permitir criar eventos com título, tipo, data e hora
- ✅ Permitir editar e apagar eventos personalizados
- ✅ Adicionar eventos com repetição semanal e mensal
- ✅ Adicionar indicadores de eventos na grelha mensal
- ✅ Adicionar notificações do browser para eventos com hora definida
- ✅ Permitir concluir, criar e editar tarefas na Agenda
- ✅ Criar vista semanal em grelha horária, ao estilo do Google Calendar
- ✅ Mostrar no calendário as tarefas com hora definida, com duração
- ✅ Criar tarefas e eventos ao tocar numa hora livre do calendário (removido na sessão 03: as horas livres já não aparecem)
- ✅ Mostrar a lista de tarefas apenas no submenu Tarefas
- ✅ Criar organizações nas Definições (ex.: Casa) e entrar com código
- ✅ Partilhar tarefas entre membros da organização com a etiqueta da organização ou Pessoal
- ✅ Guardar tarefas com datas reais em vez de Hoje/Amanhã
- ✅ Sincronizar com o Google Calendar nos dois sentidos (com a app aberta)
- Adicionar notificações em segundo plano através de Firebase Cloud Messaging
- ✅ Adicionar tarefas recorrentes (diárias, semanais e mensais; conclusão por ocorrência)
- ✅ Eventos com repetição diária e mensais corretos em meses curtos
- ✅ Relógio próprio para escolher a hora (arrastar ponteiro, começa na hora atual)
- Melhorar a previsão de tempo disponível com durações de tarefas e refeições

## Alimentação

- ✅ Criar a área de Alimentação
- ✅ Criar o submenu de Refeições
- ✅ Criar o submenu de Calorias
- ✅ Integrar a Lista de Compras na área de Alimentação
- ✅ Planear refeições preparadas e futuras
- ✅ Permitir editar nome, dia, horário e estado das refeições
- ✅ Registar refeições e calcular o total diário de calorias
- ✅ Adicionar tipo de refeição, dose e remoção de registos
- ✅ Estimar calorias por alimento e dose em gramas
- ✅ Expandir a tabela de alimentos comuns
- ✅ Criar seleção/captura e pré-visualização de fotografias
- ~~Criar a área de Despensa~~ (removido no redesign)
- ~~Registar quantidades e datas de validade~~ (removido no redesign)
- ~~Alertar para ingredientes próximos da validade~~ (removido no redesign)
- ~~Enviar ingredientes da despensa para a lista de compras sem duplicados~~ (removido no redesign)
- ✅ Gerar ingredientes automaticamente a partir do plano de refeições
- ✅ Ajustar quantidades ao número de doses
- ~~Excluir ingredientes já existentes na despensa~~ (removido no redesign)
- ✅ Criar tendências de peso, macronutrientes e consistência calórica
- ✅ Melhorar o cálculo nutricional por receita
- ✅ Criar editor de receitas com ingredientes, quantidades, unidades e doses
- ✅ Mostrar calorias e macronutrientes por dose em cada refeição
- ✅ Registar uma dose da receita no contador de calorias
- ✅ Reiniciar o contador de calorias todos os dias
- ✅ Calcular os macronutrientes do dia a partir dos registos reais
- ✅ Integrar análise automática de calorias a partir de fotografias
- ✅ Criar servidor de análise de fotografias com Claude (`npm run server`)
- Publicar o servidor de análise de fotografias num ambiente de produção
- Ligar as tendências nutricionais a históricos reais introduzidos pelo utilizador
- Criar um planeador de preparação de refeições em lote
- Adicionar instruções passo a passo para `meal prep`
- Criar calculador de substituição de ingredientes
- Recalcular o valor nutricional após substituições
- Adicionar registo de consumo de água
- Adicionar rastreio de hábitos diários

## Exercício

- ✅ Substituir o menu Saúde pelo menu Exercício
- ✅ Criar o plano semanal de exercícios
- ✅ Criar o histórico visual de treinos
- ✅ Permitir concluir treinos
- ✅ Permitir editar nome, descrição e duração dos treinos
- ✅ Criar cronómetro de treinos em tempo real
- ✅ Adicionar descanso programado de 60 segundos
- ✅ Registar cargas e repetições durante os treinos

## Emprego

- ✅ Criar a área de ajuda à procura de emprego
- ✅ Definir três pesquisas configuráveis no código
- ✅ Criar três abas de resultados
- ✅ Adicionar links para LinkedIn, Indeed e Net-Empregos
- ✅ Preparar a integração com uma API autorizada
- ✅ Desativar temporariamente o menu de Emprego (`lib/features.js`)
- Criar um backend/API autorizado para agregar ofertas
- Ligar a área de Emprego ao endpoint configurado
- Apresentar ofertas individuais com empresa, localização e ligação direta

## Firebase e dados

- ✅ Instalar e configurar o SDK Firebase
- ✅ Configurar autenticação anónima
- ✅ Criar a base de dados Firestore
- ✅ Publicar as regras de `firestore.rules`
- ✅ Confirmar a ligação Firebase num ambiente real
- ✅ Sincronizar tarefas, compras, refeições, calorias e treinos
- ✅ Criar persistência local com `localStorage`
- ✅ Reforçar sincronização local-first com nova tentativa após reconexão
- Melhorar a resolução de conflitos entre alterações offline
- ✅ Sincronizar tarefas da casa através de uma coleção Firestore protegida por membros
- ✅ Contas com email/palavra-passe e Google; ecrã de login; recuperar palavra-passe
- ✅ Sincronização em tempo real entre dispositivos (onSnapshot)
- ✅ Tema claro/escuro guardado na conta

## PWA e notificações

- ✅ Criar manifest PWA
- ✅ Criar e registar service worker
- ✅ Preparar suporte push
- ✅ Preparar integração FCM com chave VAPID
- Integrar FCM com envio real a partir de um servidor
- Melhorar o cache offline e testar sincronização em vários dispositivos

## Qualidade e produção

- ✅ Validar o projeto através do build de produção
- ✅ Verificar ficheiros alterados sem erros
- ✅ Traduzir a interface para português de Portugal
- ✅ Converter preços para euros
- ✅ Criar README e documentar funcionalidades
- ✅ Criar a pasta `lixo/` e mover ficheiros antigos sem os apagar
- ✅ Reorganizar dados, hooks e serviços por responsabilidade
- ✅ Remover código e dependências não utilizadas
- ✅ Reorganizar as pastas por área (layout, ui, inicio, agenda, alimentacao, exercicio, definicoes; lib/firebase e lib/api)
- ✅ Mover ficheiros sem uso para `lixo/` (com `lixo/LEIA-ME.md`) e mover as notas de melhorias para `docs/`
- ✅ Corrigir o anel de calorias que não aparecia
- ✅ Corrigir datas com um dia de atraso por causa do fuso horário
- ✅ Corrigir o erro que impedia abrir o separador Calorias
- ✅ Testes da Agenda, recorrência, login, relógio, Google Calendar, cestos de compras e sobreposição (`npm test`, 46 testes)
- Expandir testes aos restantes fluxos
- Melhorar o desempenho do bundle Firebase através de divisão de código
- Fazer testes completos em dispositivos móveis (lista em `SESSAO-01.md`)
- ✅ Esconder do Início os dados de exemplo das áreas desligadas
- ✅ Configuração do Firebase Hosting (`npm run deploy`)
- ✅ Conta com email para sincronizar telemóvel e browser; sincronização em tempo real
- ✅ Mensagem "Em desenvolvimento" em Alimentação e Treino (`lib/features.js`)
- ✅ Publicar a aplicação no Firebase Hosting (https://azeitona-assistant.web.app)
- ✅ Instalar como app no Android (WebAPK)

## Sessão 02 (Alimentação ativada)

- ✅ Ativar a Alimentação e remover os dados de exemplo (limpeza automática e botão "Apagar dados de Alimentação")
- ✅ Compras por cestos, com terminar compra, compras anteriores, adicionar produto e categorias Supermercado / Outros
- ✅ Partilhar Compras e Receitas e refeições com uma organização
- ✅ Tarefas sem hora no fim do dia; sobreposição de itens no calendário; ordem por quem acaba primeiro
- ✅ Ver outros calendários do Google (só leitura)
- ✅ Publicar a Alimentação (`npm run deploy`)
- Testar a Alimentação no Android
- Separar Receitas de Refeições, se for preciso partilhá-las em separado

## Sessão 03 (Agenda, boas-vindas e partilha)

- ✅ Eventos do Google e eventos próprios terminam sozinhos no fim do horário (sem "Em atraso")
- ✅ Tarefas com hora ficam pendentes e em atraso até serem concluídas
- ✅ Tarefas sem hora transitam para hoje até serem concluídas
- ✅ Ecrã de boas-vindas ao abrir a app (nome, frase e mascote; toca para saltar)
- ✅ Modo descanso removido do Início (fica só em Definições)
- ✅ Apagar os dados de Alimentação da organização (Definições › Dados de Alimentação)
- ✅ Com a partilha ativa, o que se acrescenta na organização é duplicado para os dados pessoais
- ✅ Remover a informação de horas livres da Agenda
- ✅ Testes: 61 (atraso/transição, duplicação, treinos e exercícios)
- ✅ Publicar a sessão 03 (`npm run deploy`)
- ✅ Treino: cronómetro persistente, "feito" por data (reinicia por semana), plano a começar vazio com adicionar/apagar, duração em minutos; área reativada (`exercicio: true`)
- ✅ Treino: biblioteca de exercícios (com grupo muscular, incluindo Joelhos), planos com exercícios e treino improvisado
- Treino: descanso configurável e progressão por exercício
- ✅ Corrigir bugs e personalizar opções da Alimentação (feito na sessão 04)
- Testar tudo no Android

## Sessão 04 (Refeições, Receitas e Exercícios)

- ✅ Ordem do menu de Alimentação: Compras, Refeições, Receitas, Calorias
- ✅ Refeições Prontas: refeições sem receita para controlar doses (+/−, "Comi 1" regista kcal)
- ✅ Planear refeições prontas ou novas em qualquer dia; marcar como comida ajusta o stock
- ✅ Calendário no fundo das Refeições com navegação entre semanas
- ✅ Botões pequenos "+ Refeição" e "+ Planear" em zonas diferentes
- ✅ Sugestão da Azeitona nas Refeições: a refeição pronta mais antiga que ainda tem doses
- ✅ Categorias de refeição à mão, guardadas (máx. 8) e reutilizáveis
- ✅ Biblioteca de ingredientes guardada (receitas e cestos) usada como sugestão
- ✅ Receitas como livro de receitas: sem dia, sem informação nutricional, sem filtros, fora da Agenda
- ✅ Gerar lista de compras escolhendo as receitas
- ✅ Botão "Cozinhar refeição" na criação de tarefas
- ✅ Exercícios com vários grupos musculares
- ✅ Treino fixo com exercícios, séries e repetições escolhidos da biblioteca
- ✅ Treino guiado com séries feitas ou saltadas e pontuação final (% de séries feitas)
- ~~Imagens nos exercícios~~ (testado e retirado; ExerciseDB/free-exercise-db avaliados)
- Publicar a sessão 04 (`npm run deploy`)
- Receitas: tempo de preparação e instruções passo a passo
- Partilhar Refeições Prontas e plano extra com organizações, se for preciso
- Testar tudo no Android
