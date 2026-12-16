import { useStore, getDados } from '../store'
import { useApp } from '../context'
import { useModal } from '../components/ui/Modal'
import { Card, Chip, Empty, Kpi, Note, RowButtons } from '../components/ui'
import { Icon } from '../components/ui/Icon'
import { FixoForm } from '../components/forms'
import { BRL, descreverPercentual, pct, plural } from '../lib/format'
import { ymShort } from '../lib/dates'
import { isActive, resumoMes, terminandoEmBreve, valorFixo } from '../lib/finance'
import { AssinaturasSecao } from './Assinaturas'

export function Fixos() {
  const { ym, today, go } = useApp()
  const { open, confirm } = useModal()
  const store = useStore()
  const dados = getDados(store)
  const r = resumoMes(dados, ym, today)
  const todos = [...store.fixos].sort((a, b) => Number(isActive(b, ym)) - Number(isActive(a, ym)) || a.dia - b.dia)
  const porCat: Record<string, number> = {}
  for (const f of r.fixos) porCat[f.categoria] = (porCat[f.categoria] ?? 0) + valorFixo(dados, f, ym)
  const maior = Object.entries(porCat).sort((a, b) => b[1] - a[1])[0]
  const breve = terminandoEmBreve(store.assinaturas, ym)
  const mostrarAviso = (store.avisos ?? []).includes('migracao-categorias-fixas')

  return (
    <>
      {mostrarAviso && (
        <Note icon="alert" tom="warn" className="mb-4">
          Seus limites antigos de <b>Moradia</b>, <b>Assinaturas</b> e <b>Educação</b> vieram para Gastos variáveis. Cadastre esses itens
          aqui (em contas fixas ou assinaturas) e depois zere esses limites, para não contar duas vezes.
          <div className="actions" style={{ marginTop: 8 }}>
            <button className="btn ghost sm" onClick={() => go('variaveis')}>
              Abrir limites
            </button>
            <button className="btn ghost sm" onClick={() => store.dispensarAviso('migracao-categorias-fixas')}>
              Entendi, ocultar
            </button>
          </div>
        </Note>
      )}
      <div className="grid-k3">
        <Kpi
          label={`Total fixo em ${ymShort(ym)}`}
          value={BRL(r.tFix + r.tAss)}
          sub={`${pct((r.tFix + r.tAss) / (r.renda || 1))} da renda prevista`}
        />
        <Kpi
          label="Contas fixas"
          value={BRL(r.tFix)}
          sub={maior ? `${plural(r.fixos.length, 'conta', 'contas')} · maior: ${maior[0]}` : 'Nenhuma conta ativa'}
        />
        <Kpi label="Assinaturas" value={BRL(r.tAss)} sub={`${plural(r.assinaturas.length, 'ativa', 'ativas')} · ${BRL(r.tAss * 12)}/ano`} />
      </div>
      {breve.length > 0 && (
        <Note icon="repeat" className="mb-4">
          Terminando em breve: {breve.map((a) => `${a.nome} (${ymShort(a.fim!)})`).join(', ')}
        </Note>
      )}
      <Card
        title="Contas fixas"
        action={
          <button className="btn sm" onClick={() => open(<FixoForm />)}>
            <Icon name="plus" size={15} stroke={2.2} />
            Novo gasto fixo
          </button>
        }
      >
        <div className="rows">
          {todos.map((f) => {
            const on = isActive(f, ym)
            return (
              <div className={`row r-fix ${on ? '' : 'muted'}`} key={f.id}>
                <div>
                  <div className="t">
                    {f.nome} {!on && <Chip>Fora deste mês</Chip>}
                  </div>
                  <div className="m">
                    {f.categoria} · dia {f.dia} · {f.forma === 'Cartão' ? 'no cartão (fatura)' : f.forma}
                    {f.percentual != null && ` · ${descreverPercentual(f.percentual, f.baseFontes, store.fontesRenda)}`}
                  </div>
                </div>
                <Chip className="hide-s">{f.fim ? `até ${ymShort(f.fim)}` : 'sem data de fim'}</Chip>
                <div className="val num">{BRL(valorFixo(dados, f, ym))}</div>
                <RowButtons
                  label={f.nome}
                  onEdit={() => open(<FixoForm fixo={f} />)}
                  onDelete={() =>
                    confirm({
                      title: `Excluir “${f.nome}”?`,
                      text: 'Ele deixa de aparecer em todos os meses, inclusive no histórico. Para encerrar só a partir de agora, edite e preencha "Termina em".',
                      confirmLabel: 'Excluir',
                      danger: true,
                      onConfirm: () => store.removerFixo(f.id),
                    })
                  }
                />
              </div>
            )
          })}
          {!todos.length && <Empty>Cadastre aluguel, condomínio, contas de consumo…</Empty>}
        </div>
      </Card>
      <AssinaturasSecao />
    </>
  )
}
