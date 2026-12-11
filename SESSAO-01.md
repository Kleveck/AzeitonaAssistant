# Sessão de 2026-10-09 — concluída

## Objetivo

Terminar a **Agenda** (Calendário e Tarefas), testá-la e começar a usá-la no Android e na web. As restantes áreas mostram "Em desenvolvimento".

**Resultado:** objetivo cumprido. A app está publicada em https://azeitona-assistant.web.app, instalada no Android e a sincronizar entre o telemóvel, o computador e o Google Calendar.

## Decisões

- O **Início** fica disponível normalmente.
- **Firebase** para Hosting, Firestore e Authentication.
- **Tarefas recorrentes** incluídas.
- **Google Calendar** nos dois sentidos, a correr **só na app** (plano gratuito, sem servidor).
- O `id` do manifest fica `"/"`. Mudá-lo cria uma app diferente e a instalada deixa de receber atualizações.

## Feito

### Agenda
- ✅ Auditoria do código da Agenda
- ✅ Tarefas recorrentes (diárias, semanais, mensais) com conclusão por ocorrência, também nas tarefas de organização
- ✅ Início a contar tarefas repetidas (hoje, amanhã, em atraso)
- ✅ Eventos com repetição diária; mensais corretos em meses curtos (dia 31)
- ✅ Relógio próprio da app: arrastar o ponteiro (horas e minutos de 1 em 1), começa na hora atual, "Definir" passa das horas para os minutos, botões que cabem no ecrã

### Contas e sincronização
- ✅ Ecrã de login como primeiro ecrã: entrar, criar conta, Google, recuperar palavra-passe, continuar sem conta
- ✅ Sincronização em tempo real entre dispositivos (testada no telemóvel e no computador)
- ✅ Tema claro/escuro guardado na conta
- ✅ Google Calendar nos dois sentidos (testado): eventos do Google na Agenda e no Início; eventos e tarefas com hora da Azeitona no Google

### Aparência e publicação
- ✅ Mensagem "Em desenvolvimento" em Alimentação e Treino (`lib/features.js`)
- ✅ Ícone da app com o busto da Azeitona, centrado (desenhado no Claude Design)
- ✅ Firebase Hosting (`npm run deploy`) e instalação no Android
- ✅ Remoção das tarefas de exemplo das instalações novas
- ✅ Testes automáticos: `npm test` (35 testes)

## Por confirmar

- ✅ Login com **Google** no ecrã de entrada: implementado e a funcionar

## Lista de testes manuais ainda por fazer

1. Criar uma organização, entrar com o código noutro dispositivo e partilhar uma tarefa recorrente.
2. Ativar as notificações com a app aberta; testar o aviso 15 minutos antes e o modo descanso.
3. Modo avião: criar uma tarefa, voltar a ligar a rede e confirmar que sincroniza.
4. Google Calendar: tarefa repetida (semanal e mensal ao dia 31) aparece certa no Google.
5. Google Calendar: depois de 1 hora, o botão "Sincronizar" na Agenda renova a autorização.

## Limitações conhecidas

- Sem FCM, os avisos só funcionam com a app aberta ou recente.
- Edições simultâneas da mesma lista em dois dispositivos: ganha a última gravação.
- O Início mostra dados de exemplo de refeições, compras e treinos até essas áreas serem usadas.
- Google Calendar: só sincroniza com a app aberta; a autorização dura cerca de 1 hora; só o calendário principal; eventos de vários dias aparecem só no primeiro dia.
- Ícone no Android: depois de o mudar, atualizar em `chrome://webapks` › Update.

## Próxima sessão (sugestões)

- Notificações em segundo plano (FCM)
- Resolução de conflitos entre alterações offline
- Reativar Alimentação e Treino (`lib/features.js`) depois de testadas
- Esconder do Início os dados de exemplo das áreas desligadas
