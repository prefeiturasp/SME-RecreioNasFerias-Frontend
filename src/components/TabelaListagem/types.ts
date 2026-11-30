import type { ReactNode } from 'react'

export type DefinicaoColuna<T> = {
  id: string
  rotulo: string
  descricaoTooltip?: string
  ordenavel?: boolean
  valorOrdenacao: (item: T) => string | number
  renderizar: (item: T) => ReactNode
}
