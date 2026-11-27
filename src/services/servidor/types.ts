export type Permissao = {
  codigo: string
  recurso: string
  nome_recurso: string
  acao: string
}

export type TipoPerfilApi = {
  id: number
  codigo: string
  nome: string
  descricao: string
  permissoes: Permissao[]
}

export type ServidorApi = {
  uuid: string
  rf: string
  nome_completo: string
  unidade_lotacao: string
  email: string
  cpf: string
  cargo: {
    uuid: string
    codigo_cargo: string
    descricao_cargo: string
  }
  perfis: {
    codigo: string
    nome: string
  }[]
}

export type FiltrosServidores = {
  nome_completo: string
  rf: string
  unidade_lotacao: string
  cargo: string
  email: string
  perfil_acesso: string
}

export const FILTROS_LISTAGEM_SERVIDORES_INICIAIS: FiltrosServidores = {
  nome_completo: '',
  rf: '',
  unidade_lotacao: '',
  cargo: '',
  email: '',
  perfil_acesso: '',
}

export type ServidoresPaginados = {
  count: number
  next: string | null
  previous: string | null
  results: ServidorApi[]
}

export type Cargo = {
  codigoCargo: string
  nomeCargo: string
}
