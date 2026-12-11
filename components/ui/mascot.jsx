// Uma pose da Azeitona por menu (public/mascot).
const mascotImages = {
  inicio: "/mascot/inicio.png",
  agenda: "/mascot/agenda.png",
  tarefas: "/mascot/tarefas.png",
  compras: "/mascot/compras.png",
  receitas: "/mascot/receitas.png",
  refeicoes: "/mascot/refeicoes.png",
  calorias: "/mascot/calorias.png",
  analise: "/mascot/analise.png",
  exercicio: "/mascot/exercicio.png",
  definicoes: "/mascot/definicoes.png",
  descanso: "/mascot/dormir.png",
}

// Nomes antigos das poses, para o código que ainda os usa.
const aliases = {
  tip: "inicio",
  yarn: "inicio",
  success: "tarefas",
  shopping: "compras",
  health: "calorias",
  exercise: "exercicio",
  sleep: "descanso",
}

function mascotSrc(pose) {
  return mascotImages[pose] ?? mascotImages[aliases[pose]] ?? mascotImages.inicio
}

export function MascotImage({ pose, className = "", alt = "Azeitona" }) {
  return <img src={mascotSrc(pose)} alt={alt} className={`object-contain object-bottom ${className}`} />
}

export function Mascot({ pose, message, detail, className = "", onClick, children }) {
  const Wrapper = onClick ? "button" : "div"
  return (
    <Wrapper
      type={onClick ? "button" : undefined}
      onClick={onClick}
      className={`flex w-full flex-col gap-2.5 rounded-[18px] border border-sand bg-cream-card p-3 text-left ${className}`}
    >
      <div className="flex items-start gap-2.5">
        <MascotImage pose={pose} className="-my-1.5 -ml-1 h-[60px] w-[54px] shrink-0" />
        <div className="min-w-0 pt-0.5">
          <p className="text-[13px] font-semibold leading-snug text-olive-deep">{message}</p>
          {detail && <p className="mt-0.5 text-[13px] leading-snug text-olive-dark/75">{detail}</p>}
        </div>
      </div>
      {children}
    </Wrapper>
  )
}
