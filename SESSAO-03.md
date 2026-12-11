# Sessão de 2026-10-13

## Objetivo

Sessão rápida: corrigir bugs e personalizar opções na Agenda e na Alimentação.

**Estado:** Agenda, geral, partilha e **Treino** concluídos, testados e publicados (`npm run deploy` feito pelo utilizador). **Alimentação por fazer** (bugs e opções ainda por descrever).

## Feito

### Agenda
- ✅ Eventos importados do Google e eventos próprios **não ficam em atraso**: decorrem à hora marcada e, no fim, ficam "Terminado" (riscados e fora do "por fazer")
- ✅ Tarefas criadas na app **com hora** ficam pendentes (e "Em atraso") até serem concluídas
- ✅ Tarefas **sem hora** transitam para hoje até serem concluídas (Agenda, Início e lista de Tarefas)
- ✅ Removida a informação de **horas livres** do dia; a sugestão das compras passou a "Tens compras por fazer. Queres que as marque hoje às HH:MM?"
- Nota: deixa de ser possível criar uma tarefa tocando numa hora vazia do dia

### Geral
- ✅ **Ecrã de boas-vindas** ao abrir (≈ 2 s): mascote, "Azeitona Assistant" e uma frase; toca para saltar (`components/layout/splash-screen.jsx`)
- ✅ **Modo descanso** retirado do Início; fica só em Definições

### Organizações e partilha
- ✅ Botão **Apagar dados da organização** (Definições › Dados de Alimentação), com confirmação; só aparece com compras ou receitas e refeições partilhadas
- ✅ Com a partilha ativa, o que se **acrescenta** na organização é duplicado para os dados pessoais (`lib/shared-mirror.js`); só acrescenta, nunca remove nem altera

### Testes
- ✅ `npm test`: 52 testes (+ regras de atraso/transição, duplicação para dados pessoais)

## Ficheiros principais alterados

`lib/tasks.js`, `lib/calendar-items.js`, `lib/shared-mirror.js`, `lib/hooks/use-shared-storage.js`, `components/agenda/*`, `components/inicio/inicio-screen.jsx`, `components/definicoes/reset-food-section.jsx`, `components/layout/splash-screen.jsx`, `src/App.jsx`

## Por testar

- [ ] (Treino testado e aprovado pelo utilizador)
- [ ] Editar ou marcar produto como comprado na organização **não** é duplicado para o pessoal (só adições); confirmar se é o pretendido

## Próxima sessão (sugestões)

- Alimentação: bugs e opções a personalizar (Compras, Receitas, Refeições, Calorias)
- Treino: séries e repetições alvo por exercício, descanso configurável, progressão por exercício
- Testar tudo no Android
- Notificações em segundo plano (FCM)

## Treino (adicionado no fim da sessão)

- ✅ Cronómetro e descanso guardam a hora de início: sobrevivem à mudança de ecrã (`lib/workouts.js`)
- ✅ "Feito" por data (`doneDates`), por isso reinicia em cada semana; o plano repete-se todas as semanas na Agenda
- ✅ Plano começa vazio; adicionar, editar (dia, nome, descrição, minutos) e apagar treinos; limpeza automática do plano de exemplo antigo
- ✅ Séries guardam `workoutId`; duração passa a minutos (número)
- ✅ Área reativada em `lib/features.js` (`exercicio: true`)

## Treino: exercícios, planos e treino improvisado

- ✅ Separador **Exercícios** no Treino: biblioteca própria (nome, grupo muscular, notas), com filtro por grupo, editar e apagar (sai também dos planos)
- ✅ **Planos**: cada treino do plano semanal pode ter uma lista ordenada de exercícios
- ✅ **Treino improvisado**: escolher exercícios da biblioteca e começar (cronómetro arranca); "Terminar treino" volta ao plano
- ✅ Registo de séries por exercício, com a última carga/repetições como sugestão
- ✅ Grupo muscular **Joelhos** adicionado
- ✅ Corrigido o painel "Novo exercício" cortado (o painel estava dentro de um bloco com `relative`)
- ✅ Preenchimento automático desligado nos formulários de treino e exercício; `npm test`: 61 testes
