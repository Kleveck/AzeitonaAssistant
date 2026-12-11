# Sessão de 2026-10-10

## Objetivo

Ativar a **Alimentação**, testá-la e corrigir os bugs que aparecerem.

**Estado:** Alimentação ativada, remodelada e **publicada** (`npm run deploy` feito ao longo da sessão e no fim). Falta testar tudo no telemóvel.

## Feito

### Alimentação
- ✅ Ativada (`alimentacao: true` em `lib/features.js`)
- ✅ Sem dados de exemplo para utilizadores novos (receitas, refeições, calorias, histórico de peso e compras começam vazios)
- ✅ Limpeza automática dos exemplos antigos nas contas que os têm (`lib/sample-data.js`), feita pelo id (`meal-1`, `cal-1`, `f1`…); o que o utilizador cria nunca é apagado
- ✅ Botão **Apagar dados de Alimentação** em Definições, com confirmação (os dados partilhados não são apagados)

### Compras
- ✅ Lista dividida por **cestos**, com nome automático ("Cesto de 10 out") e botão "Novo cesto"
- ✅ **Terminar compra** com confirmação: comprou tudo → o cesto desaparece; comprou parte → os restantes passam para um cesto novo
- ✅ **Compras anteriores**: histórico consultável, com os produtos de cada compra
- ✅ **Adicionar produto** abre uma janela: produto novo (com quantidade) ou escolher um já comprado/adicionado, com pesquisa
- ✅ Categorias **Supermercado** e **Outros** por produto, no mesmo cesto
- ✅ Remover produto do cesto
- ✅ A lista antiga por categorias converte-se sozinha num cesto

### Partilha em organizações
- ✅ Compras e Receitas e refeições podem ser partilhadas com uma organização (Definições › Partilhar na organização), marcando ou desmarcando
- ✅ Cada área só pode estar numa organização; ao desmarcar ou sair, volta aos dados pessoais
- ✅ Regras do Firestore para `organizations/{id}/data` (em `firestore.rules`)
- Receitas e refeições são uma única opção porque são os mesmos dados

### Agenda
- ✅ Tarefas sem hora aparecem no fim do dia ("Sem hora"), também no Início
- ✅ Sobreposição de itens: bloco destacado com colunas, etiqueta com o horário em que coincidem, altura proporcional à duração e nome + intervalo de horas em cada caixa
- ✅ À mesma hora, a tarefa que acaba primeiro fica primeiro (listas, dia, Início)

### Google Calendar
- ✅ Ver outros calendários da conta (subscritos, de outras pessoas), só leitura
- ✅ Definições › Escolher calendários: lista só aparece quando se pede, com Guardar / Cancelar
- ✅ Eventos de outros calendários mostram o nome do calendário

### Testes
- ✅ `npm test`: 46 testes (cestos, dados de exemplo, sobreposição, ordem das tarefas)

## Por testar (já publicado)

- [ ] Compras: cestos, terminar compra (tudo / parte), compras anteriores, adicionar produto, categorias
- [ ] Confirmar que a limpeza automática apagou os exemplos em Receitas, Refeições e Compras (se não, usar o botão de apagar)
- [ ] Partilha: marcar Compras / Receitas e refeições numa organização e ver noutro dispositivo
- [ ] Google: dar permissão para ver a lista de calendários, escolher um externo e ver os eventos
- [ ] Sobreposição no calendário com 2 e 3 itens; caixas curtas
- [ ] Receitas, Refeições, Calorias e Análise de foto: fluxos completos a partir do zero
- [ ] Modo avião, modo claro/escuro, ecrã pequeno

## Por confirmar

- Se a permissão `calendar.calendarlist.readonly` precisa de ser acrescentada no ecrã de consentimento OAuth da Google Cloud
- Se a partilha em tempo real entre dois utilizadores se comporta bem com edições simultâneas (ganha a última gravação)

## Próxima sessão (sugestões)

- Testar tudo no Android
- Corrigir os bugs que o teste em dispositivo mostrar
- Reativar o Treino (`lib/features.js`) depois de testado
- Notificações em segundo plano (FCM)

## Notas

- O `id` do manifest fica `"/"`.
- A limpeza automática só mexe nos dados pessoais, nunca nos partilhados.
