# Mockups — design "Tartaruga"

Referência visual para a implementação. Cada ecrã existe em modo claro (`claro/`) e escuro (`escuro/`), a 2× (780 × 1688 px, equivalente a 390 × 844).

Canvas original (editável): https://claude.ai/artifact/ErhGxRJ5DvkHVo5myvtWoK

| # | Ecrã | Ficheiro |
|---|---|---|
| 01 | Início | `01-inicio.png` |
| 02 | Agenda · Semana | `02-agenda-semana.png` |
| 03 | Agenda · Mês | `03-agenda-mes.png` |
| 04 | Agenda · Tarefas | `04-tarefas.png` |
| 05 | Nova tarefa (painel) | `05-nova-tarefa.png` |
| 06 | Alimentação · Compras | `06-compras.png` |
| 07 | Alimentação · Receitas | `07-receitas.png` |
| 08 | Alimentação · Refeições | `08-refeicoes.png` |
| 09 | Alimentação · Calorias | `09-calorias.png` |
| 10 | Análise de foto | `10-analise-foto.png` |
| 11 | Exercício | `11-exercicio.png` |
| 12 | Definições | `12-definicoes.png` |

## Tipografia

- Títulos: **Bricolage Grotesque** (600–700)
- Texto: **Manrope** (400–800)

## Cores

| Token | Claro | Escuro | Uso |
|---|---|---|---|
| `bg` | `#F5F1E4` | `#16110E` | fundo |
| `surface` | `#FFFDF7` | `#221A15` | cartões |
| `line` | `#E6E0CC` | `#3A2E25` | contornos e divisórias |
| `text` | `#2F3521` | `#F4ECE2` | texto principal |
| `muted` | `#6B6F5A` | `#B5A797` | texto secundário |
| `accent` | `#5F6B34` | `#D9924A` | botões, seleção, anel |
| `on-accent` | `#F5F1E4` | `#16110E` | texto sobre `accent` |
| `active` | `#3F4A26` | `#E8A862` | separador ativo, ligações |
| `highlight` | `#B8743F` | `#D8D36A` | destaques secundários |
| `danger` | `#C0563F` | `#E26B5A` | atrasos, validade |
| `strong` | `#3F4A26` | `#D8D36A` | cartão de destaque (treino, foto) |
| `green-block` | `#E4E8CC` | `#2B3322` | etiquetas e blocos "Casa" |
| `warm-block` | `#F3E5D6` | `#3A2818` | etiquetas e blocos "Pessoal"/refeições |
| `calm` | `#E9E4D2` | `#2A2340` | cartão de descanso |

A lista completa de tokens e a estrutura de cada ecrã estão em `design-assets/gerar-ecras-tartaruga.py` (fora do projeto, na pasta `AS/`).

## Mascote

As poses da mascote por menu estão em `AS/design-assets/mascote-nova/` (`01-inicio.png` … `10-definicoes.png`). Ainda falta a pose a dormir para o cartão "Modo descanso" (prompt nº 11 em `AS/design-assets/prompts-mascote-nova.md`).
