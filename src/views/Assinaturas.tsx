import { useStore } from '../store'
import { useApp } from '../context'
import { useModal } from '../components/ui/Modal'
import { Card, Chip, Empty, RowButtons } from '../components/ui'
import { Icon } from '../components/ui/Icon'
import { AssinaturaForm } from '../components/forms'
import { BRL } from '../lib/format'
import { chipAssinatura, isActive } from '../lib/finance'

/** Seção de assinaturas dentro de Gastos fixos, em blocos (diferente da lista de contas). */
export function AssinaturasSecao() {
  const { ym } = useApp()
  const { open, confirm } = useModal()
  const store = useStore()
  const ativas = store.assinaturas.filter((a) => isActive(a, ym))
  const total = ativas.reduce((s, a) => s + a.valor, 0)
  const todas = [...store.assinaturas].sort((a, b) => Number(isActive(b, ym)) - Number(isActive(a, ym)) || b.valor - a.valor)

  return (
    <Card
      className="mt-4"
      title="Assinaturas"
      sub={ativas.length ? `${BRL(total)}/mês · ${BRL(total * 12)}/ano` : undefined}
      action={
        <button className="btn sm" onClick={() => open(<AssinaturaForm />)}>
          <Icon name="plus" size={15} stroke={2.2} />
          Nova assinatura
        </button>
      }
    >
      <div id="assinaturas" className="ass-grid">
        {todas.map((a) => {
          const on = isActive(a, ym)
          const chip = chipAssinatura(a, ym)
          return (
            <div className={`ass-tile ${on ? '' : 'muted'}`} key={a.id}>
              <div className="ass-top">
                <div className="av" aria-hidden="true">
                  {a.nome[0]?.toUpperCase()}
                </div>
                <RowButtons
                  label={a.nome}
                  onEdit={() => open(<AssinaturaForm ass={a} />)}
                  onDelete={() =>
                    confirm({
                      title: `Excluir “${a.nome}”?`,
                      text: 'Ela some de todos os meses, inclusive do histórico. Para registrar que acabou, prefira editar e preencher "Até quando".',
                      confirmLabel: 'Excluir',
                      danger: true,
                      onConfirm: () => store.removerAssinatura(a.id),
                    })
                  }
                />
              </div>
              <div className="t">{a.nome}</div>
              <div className="ass-val num">
                {BRL(a.valor)}
                <small>/mês</small>
              </div>
              <div className="m">
                {a.categoria} · cobra dia {a.dia}
                {chip.restante != null && ` · restam ${BRL(chip.restante)}`}
              </div>
              <Chip tom={chip.tom}>{chip.label}</Chip>
            </div>
          )
        })}
        {!todas.length && <Empty>Nenhuma assinatura cadastrada.</Empty>}
      </div>
    </Card>
  )
}
