import { describe, expect, it } from 'vitest'
import { corpoInscricao } from './corpoInscricao'
import type { DadosCadastroInscricao } from './types'

const dados: DadosCadastroInscricao = {
  polo: 'polo-1',
  tipoEstudante: 'ESTUDANTE_DA_REDE',
  grupo: 'BERCARIO_I',
  participanteMigranteSemCPF: false,
  registroNacionalMigratorio: '',
  codigoEol: '1234567',
  cpf: '12345678901',
  cpf_participante: '',
  nomeCompleto: 'Ana Souza',
  dataNascimento: '2020-03-15',
  nomeResponsavel: 'Maria Souza',
  nomeSocialResponsavel: '',
  cep: '05508000',
  logradouro: 'Exemplo',
  tipoLogradouro: 'Rua',
  numero: '100',
  complemento: '',
  bairro: 'Centro',
  cidade: 'São Paulo',
  telefone1: '11999999999',
  telefone2: '',
  email: 'maria@example.com',
  dreCodigoEol: '108100',
  dreNome: 'DRE Butantã',
  possui_deficiencia: false,
  deficiencias: [],
  outra_deficiencia: '',
  possui_problema_saude: false,
  problemas_saude: [],
  outro_problema_saude: '',
  usuario_medicacao_ou_tratamento_continuo: false,
  medicacao_ou_tratamento_continuo: '',
  possui_restricao_medicamento_pronto_atendimento: false,
  restricao_medicamento_pronto_atendimento: '',
  possui_convenio_medico: false,
  convenio_medico: '',
  unidadeEducacional: 'EMEF Teste',
  unidadeEducacionalCodigoEol: '094633',
  unidadeEducacionalTipo: 'EMEF',
  nomeTurma: '7C',
  ano: '7',
  podeIrEmboraSozinho: 'sim',
  responsavelRetirada: 'Maria Souza',
  autorizaUsoPiscina: 'nao',
  tipoEscola: '',
  responsavelLegalRealizaInscricao: '',
  responsavelPelaInscricaoNome: '',
  responsavelPelaInscricaoCpf: '',
  aceitouTermoLgpd: true,
}

describe('corpoInscricao', () => {
  it('monta o corpo com os nomes do contrato', () => {
    expect(corpoInscricao(dados)).toMatchObject({
      edicao: null,
      polo: 'polo-1',
      nome_participante: 'Ana Souza',
      data_nascimento: '2020-03-15',
      participante_migrante_sem_cpf: false,
      registro_nacional_migratorio: '',
      tipo_logradouro: 'Rua',
      pode_ir_embora_sozinho: true,
      autoriza_uso_piscina: false,
    })
  })

  it('envia os dados migratórios somente quando o checkbox está marcado', () => {
    expect(
      corpoInscricao({
        ...dados,
        participanteMigranteSemCPF: true,
        registroNacionalMigratorio: '123456789',
      }),
    ).toMatchObject({
      participante_migrante_sem_cpf: true,
      registro_nacional_migratorio: '123456789',
    })

    expect(
      corpoInscricao({
        ...dados,
        registroNacionalMigratorio: 'valor oculto',
      }),
    ).toMatchObject({
      participante_migrante_sem_cpf: false,
      registro_nacional_migratorio: '',
    })
  })

  it('envia nulo quando polo, nascimento ou sim/não estão vazios', () => {
    expect(
      corpoInscricao({
        ...dados,
        polo: '   ',
        dataNascimento: '  ',
        tipoLogradouro: '',
        podeIrEmboraSozinho: '',
        autorizaUsoPiscina: '',
      }),
    ).toMatchObject({
      polo: null,
      data_nascimento: null,
      tipo_logradouro: 'N/I',
      pode_ir_embora_sozinho: null,
      autoriza_uso_piscina: null,
      responsavel_legal_realiza_inscricao: null,
      responsavel_pela_inscricao_nome: '',
      responsavel_pela_inscricao_cpf: '',
    })
  })

  it('envia verdadeiro e omite nome e CPF quando o responsável legal inscreve', () => {
    expect(
      corpoInscricao({
        ...dados,
        responsavelLegalRealizaInscricao: 'sim',
        responsavelPelaInscricaoNome: 'Tia Ana',
        responsavelPelaInscricaoCpf: '12345678909',
      }),
    ).toMatchObject({
      responsavel_legal_realiza_inscricao: true,
      responsavel_pela_inscricao_nome: '',
      responsavel_pela_inscricao_cpf: '',
    })
  })

  it('envia falso com nome e CPF quando outra pessoa inscreve', () => {
    expect(
      corpoInscricao({
        ...dados,
        responsavelLegalRealizaInscricao: 'nao',
        responsavelPelaInscricaoNome: 'Tia Ana',
        responsavelPelaInscricaoCpf: '12345678909',
      }),
    ).toMatchObject({
      responsavel_legal_realiza_inscricao: false,
      responsavel_pela_inscricao_nome: 'Tia Ana',
      responsavel_pela_inscricao_cpf: '12345678909',
    })
  })
})
