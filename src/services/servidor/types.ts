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
  cpf_anonimizado: string
  cargo: {
    uuid: string
    codigo_cargo: string
    descricao_cargo: string
  }
  perfis: {
    codigo: string
    nome: string
  }[]
  is_active: boolean
}

export type FiltrosServidores = {
  nome_completo: string
  rf: string
  unidade_lotacao: string
  cargo: string
  email: string
  perfil_acesso: string
  status: string
}

export const FILTROS_LISTAGEM_SERVIDORES_INICIAIS: FiltrosServidores = {
  nome_completo: '',
  rf: '',
  unidade_lotacao: '',
  cargo: '',
  email: '',
  perfil_acesso: '',
  status: '',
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

export type CargoConsulta = {
  codigo_cargo: number
  descricao_cargo: string
}

export type ServidorConsultado = {
  rf: string
  nome_completo: string
  unidade_lotacao: string
  cargo: CargoConsulta | null
  email: string
  cpf: string
}

export type CargoServidor = {
  uuid: string
  codigo_cargo: number
  descricao_cargo: string
}

export type PerfilServidor = {
  codigo: string
  nome: string
}

export type ServidorCadastrado = {
  uuid: string
  rf: string
  nome_completo: string
  email: string
  cpf: string
  unidade_lotacao: string
  cargo: CargoServidor | null
  perfis: PerfilServidor[]
  is_active: boolean
}

export type DadosCadastroServidor = {
  rf: string
  tipoPerfil: string
}
