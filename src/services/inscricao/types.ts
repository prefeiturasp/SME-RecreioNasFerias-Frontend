export type TipoEstudanteInscricao = 'ESTUDANTE_DA_REDE' | 'ESTUDANTE_EXTERNO'

export type GrupoInscricao =
  | 'BERCARIO_I'
  | 'BERCARIO_II'
  | 'MINI_GRUPO_I'
  | 'MINI_GRUPO_II'
  | 'QUATRO_A_14_ANOS'

export type StatusInscricao = 'RASCUNHO' | 'COMPLETA' | 'CANCELADA'

export type DadosCadastroInscricao = {
  polo: string
  tipoEstudante: string
  grupo: string
  participanteMigranteSemCPF: boolean
  registroNacionalMigratorio: string
  codigoEol: string
  cpf: string
  cpf_participante: string
  nomeCompleto: string
  dataNascimento: string
  nomeResponsavel: string
  nomeSocialResponsavel: string
  cep: string
  logradouro: string
  tipoLogradouro: string
  numero: string
  complemento: string
  bairro: string
  cidade: string
  telefone1: string
  telefone2: string
  email: string
  dreCodigoEol: string
  dreNome: string
  possui_deficiencia: boolean
  deficiencias: string[]
  outra_deficiencia: string | null
  possui_problema_saude: boolean
  problemas_saude: string[]
  outro_problema_saude: string | null
  usuario_medicacao_ou_tratamento_continuo: boolean
  medicacao_ou_tratamento_continuo: string | null
  possui_restricao_medicamento_pronto_atendimento: boolean
  restricao_medicamento_pronto_atendimento: string | null
  possui_convenio_medico: boolean
  convenio_medico: string | null
  unidadeEducacional: string
  unidadeEducacionalCodigoEol: string
  unidadeEducacionalTipo: string
  nomeTurma: string
  ano: string
  podeIrEmboraSozinho: '' | 'sim' | 'nao'
  responsavelRetirada: string
  autorizaUsoPiscina: '' | 'sim' | 'nao'
  tipoEscola: '' | 'ESTADUAL' | 'PARTICULAR'
  responsavelLegalRealizaInscricao: '' | 'sim' | 'nao'
  responsavelPelaInscricaoNome: string
  responsavelPelaInscricaoCpf: string
  aceitouTermoLgpd: boolean
}

export type Inscricao = {
  uuid: string
  edicao: string | null
  polo: string | null
  tipo_estudante: TipoEstudanteInscricao | ''
  tipo_estudante_label: string
  grupo: GrupoInscricao | ''
  grupo_label: string
  participante_migrante_sem_cpf: boolean
  registro_nacional_migratorio?: string
  codigo_eol: string
  cpf: string
  cpf_participante: string
  nome_participante: string
  data_nascimento: string | null
  responsavel_nome: string
  responsavel_nome_social: string
  cep: string
  tipo_logradouro: string
  logradouro: string
  numero: string
  complemento: string
  bairro: string
  cidade: string
  telefone_contato_1: string
  telefone_contato_2: string
  email: string
  dre_codigo_eol: string
  dre_nome: string
  status: StatusInscricao
  status_label: string
  ativo: boolean
  possui_deficiencia: boolean
  deficiencias: string[]
  outra_deficiencia: string
  possui_problema_saude: boolean
  problemas_saude: string[]
  outro_problema_saude: string
  usuario_medicacao_ou_tratamento_continuo: boolean
  medicacao_ou_tratamento_continuo: string
  possui_restricao_medicamento_pronto_atendimento: boolean
  restricao_medicamento_pronto_atendimento: string
  possui_convenio_medico: boolean
  convenio_medico: string
  tipo_escola: '' | 'ESTADUAL' | 'PARTICULAR'
  tipo_escola_label: string
  unidade_educacional: string
  unidade_educacional_codigo_eol: string
  unidade_educacional_tipo: string
  nome_turma: string
  ano: string
  pode_ir_embora_sozinho: boolean | null
  responsavel_retirada: string
  autoriza_uso_piscina: boolean | null
  aceitou_termo_lgpd: boolean
}

export type FiltrosIncricoesParticipantes = {
  codigo_eol: string
  cpf: string
  cpf_participante: string
  grupo: string
  nome_participante: string
  polo: string
  status: string
  tipo_estudante: string
}

export const FILTROS_LISTAGEM_INSCRICOES_PARTICIPANTES_INICIAIS: FiltrosIncricoesParticipantes =
  {
    codigo_eol: '',
    cpf: '',
    cpf_participante: '',
    grupo: '',
    nome_participante: '',
    polo: '',
    status: '',
    tipo_estudante: '',
  }

export type EdicaoResumoInscricao = {
  uuid: string
  nome: string
}

export type InscricaoApi = Omit<Inscricao, 'edicao'> & {
  edicao: EdicaoResumoInscricao | null
  grupo_label: string
  status_label: string
  polo_nome: string
  tipo_estudante_label: string
  cpf_participante_anonimizado: string | null
}

export type InscricoesParticipantesPaginada = {
  count: number
  next: string | null
  previous: string | null
  results: InscricaoApi[]
}

export type OpcaoChoice = {
  value: string
  label: string
}

export type ValoresChoicesInscricao = {
  grupo_inscricao: OpcaoChoice[]
  tipo_estudante: OpcaoChoice[]
  status_inscricao: OpcaoChoice[]
  deficiencias: OpcaoChoice[]
  problemas_saude: OpcaoChoice[]
}

export type PoloElegivel = {
  uuid: string
  codigo_eol: string
  nome_polo: string
  dre_codigo_eol: string
  dre_nome: string
}

export type PoloResumoInscricao = {
  uuid: string
  nome_polo: string
}

export type InscricaoDetalhe = Omit<Inscricao, 'polo' | 'edicao'> & {
  polo: PoloResumoInscricao | null
  edicao: EdicaoResumoInscricao | null
  idade_detalhada: string | null
  responsavel_legal_realiza_inscricao: boolean | null
  responsavel_pela_inscricao_nome: string
  responsavel_pela_inscricao_cpf: string
}

export type ParticipanteEol = {
  codigo_eol: string
  nome_participante: string
  data_nascimento: string
  responsavel_nome: string
  responsavel_nome_social: string
  cep: string
  tipo_logradouro: string
  logradouro: string
  numero: string
  complemento: string
  bairro: string
  cidade: string
  telefone_contato_1: string
  telefone_contato_2: string
  email: string
  nome_turma: string
  ano: string
  unidade_educacional: string
  unidade_educacional_codigo_eol: string
  unidade_educacional_tipo: string
  idade: number | null
}

export type EstudanteCpf = {
  codigo_eol: string
  nome_participante: string
  data_nascimento: string
  inscricao_uuid: string | null
  status: StatusInscricao | null
  situacao: string
  selecionavel: boolean
}
