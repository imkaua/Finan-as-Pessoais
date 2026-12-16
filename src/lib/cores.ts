/**
 * Cores das fatias dos gráficos (tema escuro). Ordem fixa, validada para
 * daltonismo entre fatias vizinhas; nunca se repete — o excedente vira "Outras".
 * Gastos usam só as 6 primeiras, porque assinaturas (violeta) e investimentos
 * (limão) têm cor própria; a renda pode usar as 7.
 */
export const CORES = ['#338ced', '#e76624', '#00a888', '#d28e05', '#e24d8b', '#0aac23', '#9887ef'] as const
export const MAX_FATIAS_GASTOS = 6
export const MAX_FATIAS_RENDA = CORES.length
export const COR_OUTROS = '#6b6f68'
export const COR_ASSINATURAS = '#9887ef'
export const COR_INVESTIMENTOS = '#c6ec4a'

/**
 * Dá uma cor a cada uma das `max` maiores fatias; as demais viram uma fatia
 * cinza "Outras …" (ou mantêm o nome, se for uma só).
 */
export function agruparFatias(
  itens: { nome: string; valor: number }[],
  max: number,
  rotuloOutras: (n: number) => string,
): { nome: string; valor: number; cor: string; itens?: { nome: string; valor: number }[] }[] {
  const top = itens.slice(0, max)
  const resto = itens.slice(max)
  const outras = resto.reduce((s, f) => s + f.valor, 0)
  return [
    ...top.map((f, i) => ({ nome: f.nome, valor: f.valor, cor: CORES[i] })),
    ...(resto.length === 1 ? [{ ...resto[0], cor: COR_OUTROS }] : []),
    ...(resto.length > 1 ? [{ nome: rotuloOutras(resto.length), valor: outras, cor: COR_OUTROS, itens: resto.map(({ nome, valor }) => ({ nome, valor })) }] : []),
  ]
}
