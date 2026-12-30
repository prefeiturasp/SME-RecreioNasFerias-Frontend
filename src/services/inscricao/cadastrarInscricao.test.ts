import { beforeEach, describe, expect, it, vi } from 'vitest'
import { api } from '../api/http'
import { cadastrarInscricao } from './cadastrarInscricao'
import type { DadosCadastroInscricao, Inscricao } from './types'

vi.mock('../api/http', () => ({
  api: { get: vi.fn(), post: vi.fn(), put: vi.fn() },
}))

const apiPostMock = vi.mocked(api.post)

const dadosInscricaoExemplo: DadosCadastroInscricao = {
  polo: '3fa85f64-5717-4562-b3fc-2c963f66afa6',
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
  possui_deficiencia: true,
  deficiencias: ['DEFICIENCIA_A', 'OUTRO'],
  outra_deficiencia: 'Deficiência informada pela família',
  possui_problema_saude: false,
  problemas_saude: [],
  outro_problema_saude: null,
  usuario_medicacao_ou_tratamento_continuo: false,
  medicacao_ou_tratamento_continuo: null,
  possui_restricao_medicamento_pronto_atendimento: false,
  restricao_medicamento_pronto_atendimento: null,
  possui_convenio_medico: false,
  convenio_medico: null,
  unidadeEducacional: 'EMEF - EMEF Professora Teste',
  unidadeEducacionalCodigoEol: '094633',
  unidadeEducacionalTipo: 'EMEF',
  nomeTurma: '7C',
  ano: '7',
  podeIrEmboraSozinho: 'nao',
  responsavelRetirada: 'Maria Fernanda Santos',
  autorizaUsoPiscina: 'sim',
  tipoEscola: '',
  responsavelLegalRealizaInscricao: '',
  responsavelPelaInscricaoNome: '',
  responsavelPelaInscricaoCpf: '',
  aceitouTermoLgpd: true,
}

const payloadEsperado = {
  edicao: null,
  polo: '3fa85f64-5717-4562-b3fc-2c963f66afa6',
  tipo_estudante: 'ESTUDANTE_DA_REDE',
  grupo: 'BERCARIO_I',
  participante_migrante_sem_cpf: false,
  registro_nacional_migratorio: '',
  codigo_eol: '1234567',
  cpf: '12345678901',
  cpf_participante: '',
  nome_participante: 'Ana Souza',
  data_nascimento: '2020-03-15',
  responsavel_nome: 'Maria Souza',
  responsavel_nome_social: '',
  cep: '05508000',
  logradouro: 'Exemplo',
  tipo_logradouro: 'Rua',
  numero: '100',
  complemento: '',
  bairro: 'Centro',
  cidade: 'São Paulo',
  telefone_contato_1: '11999999999',
  telefone_contato_2: '',
  email: 'maria@example.com',
  dre_codigo_eol: '108100',
  dre_nome: 'DRE Butantã',
  possui_deficiencia: true,
  deficiencias: ['DEFICIENCIA_A', 'OUTRO'] as string[],
  outra_deficiencia: 'Deficiência informada pela família',
  possui_problema_saude: false,
  problemas_saude: [],
  outro_problema_saude: null,
  usuario_medicacao_ou_tratamento_continuo: false,
  medicacao_ou_tratamento_continuo: null,
  possui_restricao_medicamento_pronto_atendimento: false,
  restricao_medicamento_pronto_atendimento: null,
  possui_convenio_medico: false,
  convenio_medico: null,
  unidade_educacional: 'EMEF - EMEF Professora Teste',
  unidade_educacional_codigo_eol: '094633',
  unidade_educacional_tipo: 'EMEF',
  nome_turma: '7C',
  ano: '7',
  pode_ir_embora_sozinho: false,
  responsavel_retirada: 'Maria Fernanda Santos',
  autoriza_uso_piscina: true,
  tipo_escola: '',
  responsavel_legal_realiza_inscricao: null,
  responsavel_pela_inscricao_nome: '',
  responsavel_pela_inscricao_cpf: '',
  aceitou_termo_lgpd: true,
} as const

const respostaCadastroExemplo: Inscricao = {
  uuid: '22222222-2222-2222-2222-222222222222',
  ...payloadEsperado,
  tipo_logradouro: 'Rua',
  tipo_estudante_label: 'Estudante da rede',
  tipo_escola_label: '',
  grupo_label: 'Berçário I',
  status: 'RASCUNHO',
  status_label: 'Rascunho',
  ativo: true,
  problemas_saude: [],
  deficiencias: [],
  outro_problema_saude: '',
  outra_deficiencia: '',
  medicacao_ou_tratamento_continuo: '',
  restricao_medicamento_pronto_atendimento: '',
  convenio_medico: '',
}

describe('cadastrarInscricao', () => {
  beforeEach(() => {
    apiPostMock.mockReset()
  })

  it('envia payload esperado e retorna a inscrição criada', async () => {
    apiPostMock.mockResolvedValue({ data: respostaCadastroExemplo })

    await expect(cadastrarInscricao(dadosInscricaoExemplo)).resolves.toEqual(
      respostaCadastroExemplo,
    )

    expect(apiPostMock).toHaveBeenCalledTimes(1)
    expect(apiPostMock).toHaveBeenCalledWith(
      '/api/v1/inscricoes/',
      payloadEsperado,
    )
  })

  it('envia nulo nos campos vazios e o tipo e o grupo informados', async () => {
    apiPostMock.mockResolvedValue({ data: respostaCadastroExemplo })

    await cadastrarInscricao({
      ...dadosInscricaoExemplo,
      polo: '   ',
      dataNascimento: '',
      tipoEstudante: 'ESTUDANTE_EXTERNO',
      grupo: 'MINI_GRUPO_I',
      podeIrEmboraSozinho: '',
      autorizaUsoPiscina: '',
      tipoEscola: 'ESTADUAL',
    })

    expect(apiPostMock).toHaveBeenCalledWith(
      '/api/v1/inscricoes/',
      expect.objectContaining({
        polo: null,
        data_nascimento: null,
        tipo_estudante: 'ESTUDANTE_EXTERNO',
        grupo: 'MINI_GRUPO_I',
        pode_ir_embora_sozinho: null,
        autoriza_uso_piscina: null,
        tipo_escola: 'ESTADUAL',
      }),
    )
  })

  it('envia o CPF do participante externo', async () => {
    apiPostMock.mockResolvedValue({ data: respostaCadastroExemplo })

    await cadastrarInscricao({
      ...dadosInscricaoExemplo,
      tipoEstudante: 'ESTUDANTE_EXTERNO',
      cpf_participante: '12345678901',
    })

    expect(apiPostMock).toHaveBeenCalledWith(
      '/api/v1/inscricoes/',
      expect.objectContaining({
        cpf_participante: '12345678901',
        cpf: '12345678901',
      }),
    )
  })

  it('não envia campos que ficam só no formulário', async () => {
    apiPostMock.mockResolvedValue({ data: respostaCadastroExemplo })

    const dados = {
      ...dadosInscricaoExemplo,
      agrupamento: 'Berçário',
    }

    await cadastrarInscricao(dados)

    const payload = apiPostMock.mock.calls[0][1]
    expect(payload).not.toHaveProperty('agrupamento')
    expect(payload).toMatchObject({ grupo: 'BERCARIO_I' })
  })

  it('lança erro quando a API retorna falha no cadastro', async () => {
    apiPostMock.mockRejectedValue({
      response: {
        status: 400,
        data: {
          detalhe:
            'Já existe inscrição com o identificador informado neste polo.',
        },
      },
    })

    await expect(
      cadastrarInscricao(dadosInscricaoExemplo),
    ).rejects.toMatchObject({
      response: {
        data: {
          detalhe:
            'Já existe inscrição com o identificador informado neste polo.',
        },
      },
    })
  })

  it('não inventa mensagem quando o corpo de erro está vazio', async () => {
    apiPostMock.mockRejectedValue({ response: { status: 500, data: {} } })

    await expect(
      cadastrarInscricao(dadosInscricaoExemplo),
    ).rejects.toMatchObject({
      response: { data: {} },
    })
  })
})
