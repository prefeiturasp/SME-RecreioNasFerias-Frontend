import type { DadosCadastroInscricao } from './types'

function respostaSimNao(valor: '' | 'sim' | 'nao'): boolean | null {
  if (valor === '') return null
  return valor === 'sim'
}

export function corpoInscricao(dados: DadosCadastroInscricao) {
  return {
    edicao: null,
    polo: dados.polo.trim() === '' ? null : dados.polo,
    tipo_estudante: dados.tipoEstudante,
    grupo: dados.grupo,
    participante_migrante_sem_cpf: dados.participanteMigranteSemCPF,
    registro_nacional_migratorio: dados.participanteMigranteSemCPF
      ? dados.registroNacionalMigratorio
      : '',
    codigo_eol: dados.codigoEol,
    cpf: dados.cpf,
    cpf_participante: dados.cpf_participante,
    nome_participante: dados.nomeCompleto,
    data_nascimento:
      dados.dataNascimento.trim() === '' ? null : dados.dataNascimento,
    responsavel_nome: dados.nomeResponsavel,
    responsavel_nome_social: dados.nomeSocialResponsavel,
    cep: dados.cep,
    logradouro: dados.logradouro,
    tipo_logradouro: dados.tipoLogradouro ? dados.tipoLogradouro : 'N/I',
    numero: dados.numero,
    complemento: dados.complemento,
    bairro: dados.bairro,
    cidade: dados.cidade,
    telefone_contato_1: dados.telefone1,
    telefone_contato_2: dados.telefone2,
    email: dados.email,
    dre_codigo_eol: dados.dreCodigoEol,
    dre_nome: dados.dreNome,
    possui_deficiencia: dados.possui_deficiencia,
    deficiencias: dados.deficiencias,
    outra_deficiencia: dados.outra_deficiencia,
    possui_problema_saude: dados.possui_problema_saude,
    problemas_saude: dados.problemas_saude,
    outro_problema_saude: dados.outro_problema_saude,
    usuario_medicacao_ou_tratamento_continuo:
      dados.usuario_medicacao_ou_tratamento_continuo,
    medicacao_ou_tratamento_continuo: dados.medicacao_ou_tratamento_continuo,
    possui_restricao_medicamento_pronto_atendimento:
      dados.possui_restricao_medicamento_pronto_atendimento,
    restricao_medicamento_pronto_atendimento:
      dados.restricao_medicamento_pronto_atendimento,
    possui_convenio_medico: dados.possui_convenio_medico,
    convenio_medico: dados.convenio_medico,
    tipo_escola: dados.tipoEscola,
    unidade_educacional: dados.unidadeEducacional,
    unidade_educacional_codigo_eol: dados.unidadeEducacionalCodigoEol,
    unidade_educacional_tipo: dados.unidadeEducacionalTipo,
    nome_turma: dados.nomeTurma,
    ano: dados.ano,
    pode_ir_embora_sozinho: respostaSimNao(dados.podeIrEmboraSozinho),
    responsavel_retirada: dados.responsavelRetirada,
    autoriza_uso_piscina: respostaSimNao(dados.autorizaUsoPiscina),
    responsavel_legal_realiza_inscricao: respostaSimNao(
      dados.responsavelLegalRealizaInscricao,
    ),
    responsavel_pela_inscricao_nome:
      dados.responsavelLegalRealizaInscricao === 'nao'
        ? dados.responsavelPelaInscricaoNome
        : '',
    responsavel_pela_inscricao_cpf:
      dados.responsavelLegalRealizaInscricao === 'nao'
        ? dados.responsavelPelaInscricaoCpf
        : '',
    aceitou_termo_lgpd: dados.aceitouTermoLgpd,
  }
}
