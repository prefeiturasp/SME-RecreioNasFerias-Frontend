export type SolicitacaoCadastroNaoServidor = {
  nome_completo: string
  cpf: string
  email: string
  dre_codigo: string
  unidade_codigo: string
  perfil_requerido: string
}

export type SolicitacaoCadastroNaoServidorResponse = {
  detail: string
}
