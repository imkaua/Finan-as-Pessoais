import { useState } from 'react'
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import { BRL, pct } from '../lib/format'

export interface FatiaDonut {
  nome: string
  valor: number
  cor: string
  /** Itens agrupados nesta fatia (ex.: "Outras categorias"), listados abaixo dela. */
  itens?: { nome: string; valor: number }[]
}

/**
 * Gráfico de rosca com o total no centro e a lista de fatias ao lado
 * (nome, valor e %). Passar o mouse/tocar numa fatia ou num item da lista
 * destaca os dois.
 */
export function Donut({ fatias, centro, rotulo, aria }: { fatias: FatiaDonut[]; centro: string; rotulo: string; aria: string }) {
  const [ativa, setAtiva] = useState<number | null>(null)
  const total = fatias.reduce((s, f) => s + f.valor, 0) || 1
  const sel = ativa != null ? fatias[ativa] : null

  return (
    <div className="donut">
      <div className="donut-chart" role="img" aria-label={aria}>
        <ResponsiveContainer>
          <PieChart>
            <Pie
              data={fatias}
              dataKey="valor"
              nameKey="nome"
              innerRadius="70%"
              outerRadius="100%"
              startAngle={90}
              endAngle={-270}
              paddingAngle={fatias.length > 1 ? 1.2 : 0}
              cornerRadius={4}
              stroke="var(--surface)"
              strokeWidth={2}
              isAnimationActive={false}
              onMouseEnter={(_, i) => setAtiva(i)}
              onMouseLeave={() => setAtiva(null)}
              onClick={(_, i) => setAtiva((a) => (a === i ? null : i))}
            >
              {fatias.map((f, i) => (
                <Cell key={f.nome} fill={f.cor} opacity={ativa == null || ativa === i ? 1 : 0.28} style={{ outline: 'none', transition: 'opacity .15s' }} />
              ))}
            </Pie>
            <Tooltip content={() => null} />
          </PieChart>
        </ResponsiveContainer>
        <div className="donut-centro" aria-hidden="true">
          <small>{sel ? sel.nome : rotulo}</small>
          <b className="num">{sel ? BRL(sel.valor) : centro}</b>
          {sel && <small className="num">{pct(sel.valor / total)}</small>}
        </div>
      </div>
      <ul className="donut-lista">
        {fatias.map((f, i) => (
          <li
            key={f.nome}
            className={ativa === i ? 'on' : ativa != null ? 'off' : ''}
            onMouseEnter={() => setAtiva(i)}
            onMouseLeave={() => setAtiva(null)}
          >
            <i className="dot" style={{ background: f.cor }} />
            <span className="nome">{f.nome}</span>
            <span className="p num">{pct(f.valor / total)}</span>
            <span className="v num">{BRL(f.valor)}</span>
            {f.itens && (
              <ul className="donut-sub">
                {f.itens.map((x) => (
                  <li key={x.nome}>
                    <span className="nome">{x.nome}</span>
                    <span className="p num">{pct(x.valor / total)}</span>
                    <span className="v num">{BRL(x.valor)}</span>
                  </li>
                ))}
              </ul>
            )}
          </li>
        ))}
      </ul>
    </div>
  )
}
