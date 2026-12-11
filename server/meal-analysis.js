import Anthropic from "@anthropic-ai/sdk"

const MODEL = "claude-opus-5-5"

const client = new Anthropic()

const nutritionSchema = {
  type: "object",
  additionalProperties: false,
  required: ["is_food", "meal_name", "items", "confidence", "notes"],
  properties: {
    is_food: { type: "boolean", description: "false se a fotografia não mostrar comida ou bebida." },
    meal_name: { type: "string", description: "Nome curto da refeição em português de Portugal." },
    items: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["name", "grams", "kcal", "protein", "carbs", "fat"],
        properties: {
          name: { type: "string" },
          grams: { type: "number" },
          kcal: { type: "number" },
          protein: { type: "number" },
          carbs: { type: "number" },
          fat: { type: "number" },
        },
      },
    },
    confidence: { type: "string", enum: ["baixa", "média", "alta"] },
    notes: { type: "string", description: "Uma ou duas frases sobre pressupostos (ex.: molho, óleo, tamanho da dose)." },
  },
}

const SYSTEM_PROMPT = `És o assistente de nutrição da aplicação Azeitona, usada em Portugal.
Recebes a fotografia de uma refeição e estimas o que está no prato e o seu valor nutricional.

- Identifica cada alimento visível em separado (ex.: arroz, frango, salada, molho).
- Estima o peso em gramas de cada alimento tal como está no prato (cozinhado), usando o tamanho do prato, talheres e outros objetos como referência.
- Calcula kcal, proteína, hidratos de carbono e gordura (em gramas) para esse peso, com base em valores médios de tabelas de composição de alimentos.
- Inclui gorduras de confeção prováveis (azeite, manteiga, molhos) como item próprio quando forem plausíveis, e explica isso nas notas.
- Se o utilizador acrescentar uma nota, usa-a para corrigir a identificação ou a dose.
- Usa nomes de alimentos em português de Portugal.
- Se a imagem não mostrar comida, devolve is_food=false, items vazio e explica nas notas.
- A confiança é "alta" só quando os alimentos e as doses são claramente visíveis.`

export class MealAnalysisError extends Error {
  constructor(message, status = 500) {
    super(message)
    this.status = status
  }
}

export async function analyzeMealPhoto({ imageBase64, mediaType, note }) {
  const content = [
    { type: "image", source: { type: "base64", media_type: mediaType, data: imageBase64 } },
    { type: "text", text: note ? `Nota do utilizador: ${note}` : "Analisa esta refeição." },
  ]

  let response
  try {
    response = await client.beta.messages.create({
      model: MODEL,
      max_tokens: 16000,
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      system: SYSTEM_PROMPT,
      output_config: {
        effort: "medium",
        format: { type: "json_schema", schema: nutritionSchema },
      },
      messages: [{ role: "user", content }],
    })
  } catch (error) {
    if (error instanceof Anthropic.AuthenticationError) throw new MealAnalysisError("A chave ANTHROPIC_API_KEY do servidor é inválida.", 500)
    if (error instanceof Anthropic.RateLimitError) throw new MealAnalysisError("Muitos pedidos seguidos. Tenta novamente daqui a pouco.", 429)
    if (error instanceof Anthropic.BadRequestError) throw new MealAnalysisError("A imagem não pôde ser analisada. Experimenta outra fotografia.", 400)
    if (error instanceof Anthropic.APIError) throw new MealAnalysisError("O serviço de análise está indisponível de momento.", 502)
    throw error
  }

  if (response.stop_reason === "refusal") {
    throw new MealAnalysisError("Não foi possível analisar esta fotografia.", 422)
  }
  if (response.stop_reason === "max_tokens") {
    throw new MealAnalysisError("A análise ficou incompleta. Tenta novamente.", 502)
  }

  const text = response.content.find((block) => block.type === "text")?.text
  if (!text) throw new MealAnalysisError("A análise não devolveu resultados.", 502)

  const result = JSON.parse(text)
  const round = (value) => Math.max(0, Math.round(Number(value) || 0))
  return {
    isFood: result.is_food,
    mealName: result.meal_name,
    confidence: result.confidence,
    notes: result.notes,
    items: result.items.map((item) => ({
      name: item.name,
      grams: round(item.grams),
      kcal: round(item.kcal),
      protein: round(item.protein),
      carbs: round(item.carbs),
      fat: round(item.fat),
    })),
  }
}
