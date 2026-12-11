# Sessão de 2026-10-15

## Objetivo

Personalizar a Alimentação (Refeições e Receitas) e o Treino (exercícios).

**Estado:** tudo implementado e testado pelo utilizador no ecrã. `npm test`: 64 testes a passar. **Ainda não publicado** (`npm run deploy` por fazer).

## Feito

### Alimentação › menu
- ✅ Ordem das secções: **Compras → Refeições → Receitas → Calorias**

### Alimentação › Refeições
- ✅ **Refeições Prontas** (antes "Doses em stock"): refeições sem receita, só para controlar as doses; `+` / `−` e **Comi 1** (tira uma dose e regista as kcal em Calorias, se indicadas) (`components/alimentacao/doses-stock.jsx`)
- ✅ **Planear** em qualquer dia, a partir das Refeições Prontas ou como refeição nova ainda não planeada; marcar como comida tira 1 dose do stock e desmarcar devolve-a (`components/alimentacao/plan-extras.jsx`)
- ✅ Botões **+ Refeição** (junto a "Refeições Prontas") e **+ Planear** (junto ao calendário), pequenos e em zonas diferentes
- ✅ **Calendário no fundo** da página, com setas para semanas anteriores e seguintes e "Voltar a hoje"
- ✅ **Sugestão da Azeitona** passou das Receitas para as Refeições: a refeição pronta mais antiga que ainda tem doses
- ✅ As receitas **deixaram de aparecer** neste menu (plano do dia, próximos dias e sugestão de ingredientes)

### Alimentação › categorias e ingredientes
- ✅ **Categorias à mão** em vez das fixas (Pequeno-almoço, Almoço…): ficam guardadas (máx. 8) como atalhos; `×` para esquecer uma. Usadas nas Refeições Prontas, Receitas e registo manual de Calorias
- ✅ **Biblioteca de ingredientes**: o que se escreve nas receitas e o que se adiciona aos cestos fica guardado e aparece como sugestão nos dois sítios; sem lista pré-configurada

### Alimentação › Receitas
- ✅ Receitas são um **livro de receitas**: sem dia, sem informação nutricional e já não aparecem na Agenda nem no Início
- ✅ Sem filtros por categoria; botão **+ Receita** no mesmo formato dos de Refeições
- ✅ **Gerar lista de compras** com escolha das receitas (caixas de seleção, todas marcadas por defeito)
- ✅ Na criação de uma **tarefa**, botão **Cozinhar refeição** para escolher uma receita (preenche o título)

### Treino › planos e treino guiado
- ✅ **Treino fixo com séries e repetições**: escolher exercícios da biblioteca, definir séries e repetições de cada um e a ordem (`components/exercicio/workout-plan-editor.jsx`); treinos antigos ganham 3 × 10 por omissão
- ✅ **Treino guiado**: série atual com alvo de repetições, **Série feita** / **Saltar série**, barra de progresso, saltar para outro exercício e **Terminar treino** a qualquer altura (`components/exercicio/workout-run.jsx`)
- ✅ **Pontuação** = % de séries planeadas feitas (≥90% Excelente, ≥70% Muito bom, ≥40% Bom começo); guardada em "Treinos passados" (`workout-results`) e marca o treino como feito
- O treino improvisado e o registo livre de séries ficam sem pontuação

### Treino › Exercícios
- ✅ Um exercício pode ter **vários grupos muscular** (`groups`); filtro e etiquetas por grupo; os antigos migram sozinhos
- Testada e **retirada** a ideia de imagens nos exercícios (ver abaixo)

## Imagens de exercícios (testado e retirado)

- Experimentada a pesquisa de imagens em **free-exercise-db** (fotos, domínio público, sem chave)
- Avaliado o **ExerciseDB / AscendAPI** (GIFs com boneco animado, sem chave na V1; licença não esclarecida, "All rights reserved")
- Decisão do utilizador: **sem imagens por agora**; código removido

## Ficheiros principais alterados

`components/alimentacao/{alimentacao-screen,refeicoes-section,receitas-section,compras-section,calorias-section,shared}.jsx`, `components/alimentacao/{doses-stock,plan-extras}.jsx` (novos), `components/agenda/item-form.jsx`, `components/definicoes/reset-food-section.jsx`, `components/exercicio/{exercicios-section,exercise-picker}.jsx`, `components/exercicio/{exercicio-screen,workout-plan-editor,workout-run}.jsx`, `lib/calendar-items.js`, `lib/workouts.js`

## Dados novos (Firestore / localStorage, pessoais)

`meal-stock` (refeições prontas), `meal-plan` (plano extra), `meal-categories` (máx. 8), `ingredient-library`, `workout-results`. Todos são apagados por "Apagar dados de Alimentação".

## Por testar / atenção

- [ ] Publicar com `npm run deploy`
- [ ] Testar no Android
- [ ] Refeições Prontas, plano extra e categorias **não** são partilhados com organizações (só pessoais); confirmar se é o pretendido
- [ ] Receitas antigas mantêm os campos `day` e `time`, mas já não são usados no calendário

## Próxima sessão (sugestões)

- Receitas: tempo de preparação e instruções passo a passo
- Alimentação: partilhar Refeições Prontas com a organização, se for preciso
- Treino: descanso configurável, progressão por exercício, pontuação a ter em conta repetições e carga
- Imagens de exercícios (boneco animado) se voltar a fazer sentido
- Testar tudo no Android; notificações em segundo plano (FCM)
