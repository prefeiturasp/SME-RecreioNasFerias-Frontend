export const PERFIS_EDICAO_SOLICITACOES = ['ADMINISTRADOR_COCEU'] as const
export const PERFIS_GESTAO_SOLICITACOES = [
  ...PERFIS_EDICAO_SOLICITACOES,
  'GESTOR_DICEU',
] as const

export type SolicitacaoCadastroNaoServidorPendente = {
  uuid: string
  nome_completo: string
  cpf_anonimizado: string | null
  email: string
  dre_nome: string
  nome_unidade_com_sigla_tipo_escola: string
  perfil_requerido: string
  perfil_requerido_label: string
  criado_em_label: string
}

export type FiltrosPendencias = {
  nome: string
  dre_codigo: string
  unidade_codigo: string
  data_solicitacao: string
}

export const FILTROS_PENDENCIAS_INICIAIS: FiltrosPendencias = {
  nome: '',
  dre_codigo: '',
  unidade_codigo: '',
  data_solicitacao: '',
}

export type SolicitacoesCadastroPaginadas = {
  count: number
  next: string | null
  previous: string | null
  results: SolicitacaoCadastroNaoServidorPendente[]
}

export type ParametrosPendencias = Partial<FiltrosPendencias> & {
  page?: number
  page_size?: number
}
