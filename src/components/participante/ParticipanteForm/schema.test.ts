import { describe, expect, it } from 'vitest'
import formSchema, { formSchemaRascunho } from './schema'
import {
  MENSAGEM_CPFS_IGUAIS,
  MENSAGEM_DUPLICIDADE_CPF_PARTICIPANTE,
  MENSAGEM_RESPONSAVEL_LEGAL_OBRIGATORIO,
} from './constantes'

const vazio = {
  grupo: '',
  tipoEstudante: '',
  participanteMigranteSemCPF: false,
  registroNacionalMigratorio: '',
  codigoEol: '',
  cpf: '',
  cpf_participante: '',
  possuiInscricaoCpfParticipante: false,
  possuiInscricaoEolParticipante: false,
  nomeCompleto: '',
  dataNascimento: '',
  nomeResponsavel: '',
  nomeSocialResponsavel: '',
  cep: '',
  logradouro: '',
  tipoLogradouro: '',
  numero: '',
  complemento: '',
  bairro: '',
  cidade: '',
  telefone1: '',
  telefone2: '',
  email: '',
  dreCodigoEol: '',
  polo: '',
  criancaComDeficiencia: 'nao',
  qualDeficiencia: [],
  outraDeficiencia: '',
  criancaComProblemaSaude: 'nao',
  qualProblemaSaude: [],
  outroProblemaSaude: '',
  medicacaoTratamentoContinuo: 'nao',
  qualMedicacaoTratamentoContinuo: '',
  restricaoMedicamentoProntoAtendimento: 'nao',
  qualRestricaoMedicamentoProntoAtendimento: '',
  temConvenioMedico: 'nao',
  qualConvenioMedico: '',
  unidadeEducacional: '',
  unidadeEducacionalCodigoEol: '',
  unidadeEducacionalTipo: '',
  nomeTurma: '',
  ano: '',
  podeIrEmboraSozinho: '',
  responsavelRetirada: '',
  autorizaUsoPiscina: '',
  tipoEscola: '',
  responsavelLegalRealizaInscricao: '',
  responsavelPelaInscricaoNome: '',
  responsavelPelaInscricaoCpf: '',
  aceitouTermoLgpd: true,
}

const externoProntoParaFinalizar = {
  grupo: 'QUATRO_A_14_ANOS',
  tipoEstudante: 'ESTUDANTE_EXTERNO',
  cpf_participante: '52998224725',
  nomeCompleto: 'Ana Souza',
  dataNascimento: '2018-01-01',
  cpf: '12345678909',
  nomeResponsavel: 'Maria Souza',
  cep: '01001000',
  logradouro: 'Praça da Sé',
  numero: '1',
  bairro: 'Sé',
  cidade: 'São Paulo',
  telefone1: '11999999999',
  email: 'ana@email.com',
  dreCodigoEol: 'dre',
  polo: 'polo',
  unidadeEducacional: 'Escola Estadual Modelo',
  nomeTurma: '7A',
  ano: '7',
  podeIrEmboraSozinho: 'nao',
  responsavelRetirada: 'Maria Souza',
  autorizaUsoPiscina: 'sim',
  responsavelLegalRealizaInscricao: 'sim',
  aceitouTermoLgpd: true,
}

const rascunhoRede = {
  ...vazio,
  grupo: 'ONZE_A_14_ANOS',
  tipoEstudante: 'ESTUDANTE_DA_REDE',
  codigoEol: '1234567',
  nomeCompleto: 'Ana Souza',
}

const rascunhoExterno = {
  ...vazio,
  grupo: 'ONZE_A_14_ANOS',
  tipoEstudante: 'ESTUDANTE_EXTERNO',
  cpf_participante: '52998224725',
  nomeCompleto: 'Ana Souza',
}

describe('ParticipanteForm schema', () => {
  it.each([
    [vazio, ['grupo', 'tipoEstudante']],
    [{ ...rascunhoRede, codigoEol: '' }, ['codigoEol', 'cpf']],
    [
      { ...rascunhoExterno, cpf_participante: '', nomeCompleto: '   ' },
      ['cpf_participante', 'nomeCompleto'],
    ],
  ] as const)('exige os campos mínimos do rascunho', (dados, campos) => {
    const resultado = formSchemaRascunho.safeParse(dados)

    expect(resultado.error?.issues.map((issue) => issue.path[0])).toEqual(
      campos,
    )
  })

  it('exige o consentimento LGPD também para salvar um rascunho', () => {
    const resultado = formSchemaRascunho.safeParse({
      ...rascunhoRede,
      aceitouTermoLgpd: false,
    })

    expect(resultado.success).toBe(false)
    if (resultado.success) return
    expect(resultado.error.issues).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          path: ['aceitouTermoLgpd'],
          message: 'Este campo é obrigatório.',
        }),
      ]),
    )
  })

  it.each([
    ['rascunho', formSchemaRascunho],
    ['finalização', formSchema],
  ] as const)('valida a identificação da rede em %s', (_, schema) => {
    const semParticipante = schema.safeParse({
      ...rascunhoRede,
      nomeCompleto: '',
    })
    expect(semParticipante.error?.issues).toContainEqual(
      expect.objectContaining({
        path: ['codigoEol'],
        message:
          'Consulte o código EOL ou o CPF do responsável para localizar o participante.',
      }),
    )

    const eolInvalidoComCpfValido = schema.safeParse({
      ...rascunhoRede,
      codigoEol: '12345',
      cpf: '12345678909',
    })
    expect(eolInvalidoComCpfValido.error?.issues).toContainEqual(
      expect.objectContaining({
        path: ['codigoEol'],
        message: 'Informe um código EOL válido.',
      }),
    )
  })

  it.each([
    ['CPF', { cpf: '12345678909' }],
    ['código EOL', { codigoEol: '123456' }],
    ['código EOL com sete dígitos', { codigoEol: '1234567' }],
  ])('aceita identificação por %s', (_descricao, identificador) => {
    expect(
      formSchemaRascunho.safeParse({
        ...rascunhoRede,
        codigoEol: '',
        ...identificador,
      }).success,
    ).toBe(true)
  })

  it('exige o CPF do participante externo e não exige a identificação EOL', () => {
    const resultado = formSchema.safeParse({
      ...vazio,
      grupo: 'QUATRO_A_14_ANOS',
      tipoEstudante: 'ESTUDANTE_EXTERNO',
      cpf_participante: '52998224725',
      nomeCompleto: 'Ana Souza',
      dataNascimento: '2018-01-01',
      cpf: '12345678909',
      nomeResponsavel: 'Maria Souza',
      cep: '01001000',
      logradouro: 'Praça da Sé',
      numero: '1',
      bairro: 'Sé',
      cidade: 'São Paulo',
      telefone1: '11999999999',
      email: 'ana@email.com',
      dreCodigoEol: 'dre',
      polo: 'polo',
      tipoEscola: 'ESTADUAL',
      unidadeEducacional: 'Escola Estadual Modelo',
      nomeTurma: '7A',
      ano: '7',
      podeIrEmboraSozinho: 'nao',
      responsavelRetirada: 'Maria Souza',
      autorizaUsoPiscina: 'sim',
      responsavelLegalRealizaInscricao: 'sim',
    })

    expect(resultado.success).toBe(true)
  })

  it.each([
    ['ESTUDANTE_DA_REDE', false],
    ['ESTUDANTE_EXTERNO', true],
  ])(
    'aplica a trava de CPFs iguais para %s: %s',
    (tipoEstudante, deveBloquear) => {
      const resultado = formSchema.safeParse({
        ...vazio,
        tipoEstudante,
        cpf: '12345678909',
        cpf_participante: '12345678909',
      })

      const erros = resultado.error?.issues ?? []
      const temErroCpf = erros.some(
        ({ path, message }) =>
          path[0] === 'cpf' && message === MENSAGEM_CPFS_IGUAIS,
      )
      expect(temErroCpf).toBe(deveBloquear)
    },
  )

  it('rejeita CPF de estudante externo com inscrição na edição vigente', () => {
    const resultado = formSchema.safeParse({
      ...vazio,
      tipoEstudante: 'ESTUDANTE_EXTERNO',
      cpf_participante: '12345678909',
      possuiInscricaoCpfParticipante: true,
    })

    expect(resultado.success).toBe(false)
    if (resultado.success) return
    expect(resultado.error.issues).toContainEqual(
      expect.objectContaining({
        path: ['cpf_participante'],
        message: MENSAGEM_DUPLICIDADE_CPF_PARTICIPANTE,
      }),
    )
  })

  it.each([
    ['', 'Este campo é obrigatório.'],
    ['123', 'Informe um CPF válido.'],
    ['12345678900', 'Informe um CPF válido.'],
  ])(
    'mantém os erros de CPF e duplicidade para estudante externo com CPF %s',
    (cpfParticipante, mensagem) => {
      const resultado = formSchema.safeParse({
        ...vazio,
        tipoEstudante: 'ESTUDANTE_EXTERNO',
        cpf_participante: cpfParticipante,
        possuiInscricaoCpfParticipante: true,
      })

      expect(resultado.success).toBe(false)
      if (resultado.success) return
      expect(
        resultado.error.issues
          .filter(
            (issue) =>
              issue.code === 'custom' && issue.path[0] === 'cpf_participante',
          )
          .map((issue) => issue.message),
      ).toEqual([mensagem, MENSAGEM_DUPLICIDADE_CPF_PARTICIPANTE])
    },
  )

  it('exige todos os dados de identificação do estudante externo na ordem prevista', () => {
    const resultado = formSchema.safeParse({
      ...vazio,
      tipoEstudante: 'ESTUDANTE_EXTERNO',
      cpf_participante: '12345678909',
    })

    expect(resultado.success).toBe(false)
    if (resultado.success) return
    expect(
      resultado.error.issues
        .filter((issue) =>
          [
            'nomeCompleto',
            'dataNascimento',
            'cpf',
            'nomeResponsavel',
            'cep',
            'logradouro',
            'numero',
            'bairro',
            'cidade',
          ].includes(String(issue.path[0])),
        )
        .map((issue) => [issue.path[0], issue.message]),
    ).toEqual(
      [
        'nomeCompleto',
        'dataNascimento',
        'cpf',
        'nomeResponsavel',
        'cep',
        'logradouro',
        'numero',
        'bairro',
        'cidade',
      ].map((campo) => [campo, 'Este campo é obrigatório.']),
    )
  })

  it('exige CPF do participante somente para estudante externo', () => {
    const resultado = formSchema.safeParse({
      ...vazio,
      tipoEstudante: 'ESTUDANTE_EXTERNO',
      cpf_participante: '',
    })

    expect(resultado.success).toBe(false)
    if (resultado.success) return
    expect(resultado.error.issues).toContainEqual(
      expect.objectContaining({
        path: ['cpf_participante'],
        message: 'Este campo é obrigatório.',
      }),
    )
    const caminhosDosErros = resultado.error.issues.map(
      (issue) => issue.path[0],
    )
    expect(caminhosDosErros).not.toContain('codigoEol')
    expect(caminhosDosErros).toContain('cpf')
  })

  it.each([
    ['rascunho', formSchemaRascunho, rascunhoExterno],
    [
      'inscrição completa',
      formSchema,
      {
        ...vazio,
        ...externoProntoParaFinalizar,
        tipoEscola: 'ESTADUAL',
      },
    ],
  ] as const)(
    'permite CPF vazio para participante migrante sem CPF em %s',
    (_acao, schema, dados) => {
      const resultado = schema.safeParse({
        ...dados,
        participanteMigranteSemCPF: true,
        cpf_participante: '',
      })

      expect(resultado.success).toBe(true)
    },
  )

  it('continua validando o CPF quando preenchido para participante migrante sem CPF', () => {
    const resultado = formSchemaRascunho.safeParse({
      ...rascunhoExterno,
      participanteMigranteSemCPF: true,
      cpf_participante: '123',
    })

    expect(resultado.error?.issues).toContainEqual(
      expect.objectContaining({
        path: ['cpf_participante'],
        message: 'Informe um CPF válido.',
      }),
    )
  })

  it.each(['codigoEol', 'cpf'] as const)(
    'exige telefone, e-mail, DRE e polo após consulta por %s',
    (campoConsulta) => {
      const resultado = formSchema.safeParse({
        ...vazio,
        [campoConsulta]: campoConsulta === 'cpf' ? '12345678901' : '123456',
      })

      expect(resultado.success).toBe(false)
      if (resultado.success) return
      expect(resultado.error.issues.map((issue) => issue.path[0])).toEqual(
        expect.arrayContaining(['telefone1', 'email', 'dreCodigoEol', 'polo']),
      )
    },
  )

  it('exige uma resposta explícita em todas as perguntas de saúde', () => {
    const resultado = formSchema.safeParse({
      ...vazio,
      criancaComDeficiencia: '',
      criancaComProblemaSaude: '',
      medicacaoTratamentoContinuo: '',
      restricaoMedicamentoProntoAtendimento: '',
      temConvenioMedico: '',
    })

    expect(resultado.success).toBe(false)
    if (resultado.success) return
    expect(resultado.error.issues.map((issue) => issue.path[0])).toEqual(
      expect.arrayContaining([
        'criancaComDeficiencia',
        'criancaComProblemaSaude',
        'medicacaoTratamentoContinuo',
        'restricaoMedicamentoProntoAtendimento',
        'temConvenioMedico',
      ]),
    )
  })

  it('rejeita CPF incompleto', () => {
    const resultado = formSchema.safeParse({ ...vazio, cpf: '123' })
    expect(resultado.success).toBe(false)
    if (resultado.success) return
    expect(resultado.error.issues.map((issue) => issue.message)).toContain(
      'Informe um CPF válido.',
    )
  })

  it('rejeita CPF com máscara', () => {
    expect(
      formSchema.safeParse({ ...vazio, cpf: '123.456.789-01' }).success,
    ).toBe(false)
  })

  it('rejeita telefone incompleto', () => {
    expect(formSchema.safeParse({ ...vazio, telefone1: '123' }).success).toBe(
      false,
    )
    expect(formSchema.safeParse({ ...vazio, telefone2: '123' }).success).toBe(
      false,
    )
  })

  it('aceita telefone com 10 ou 11 dígitos', () => {
    expect(
      formSchemaRascunho.safeParse({ ...rascunhoRede, telefone1: '1133334444' })
        .success,
    ).toBe(true)
    expect(
      formSchemaRascunho.safeParse({
        ...rascunhoRede,
        telefone2: '(11) 99999-9999',
      }).success,
    ).toBe(true)
  })

  it('rejeita e-mail preenchido em formato inválido', () => {
    const resultado = formSchema.safeParse({ ...vazio, email: 'ana' })
    expect(resultado.success).toBe(false)
  })

  it('aceita e-mail preenchido em formato válido', () => {
    expect(
      formSchemaRascunho.safeParse({ ...rascunhoRede, email: 'ana@email.com' })
        .success,
    ).toBe(true)
  })

  it('grava o e-mail em minúsculas', () => {
    const resultado = formSchemaRascunho.safeParse({
      ...rascunhoRede,
      email: ' Ana@Email.com ',
    })
    expect(resultado.success && resultado.data.email).toBe('ana@email.com')
  })

  it.each([
    ['criancaComDeficiencia', 'qualDeficiencia'],
    ['criancaComProblemaSaude', 'qualProblemaSaude'],
    ['medicacaoTratamentoContinuo', 'qualMedicacaoTratamentoContinuo'],
    [
      'restricaoMedicamentoProntoAtendimento',
      'qualRestricaoMedicamentoProntoAtendimento',
    ],
    ['temConvenioMedico', 'qualConvenioMedico'],
  ] as const)(
    'exige %s quando marcado como sim',
    (campoRadio, campoDependente) => {
      const resultado = formSchema.safeParse({
        ...vazio,
        [campoRadio]: 'sim',
      })

      expect(resultado.success).toBe(false)
      if (resultado.success) return
      expect(resultado.error.issues.map((issue) => issue.path[0])).toContain(
        campoDependente,
      )
    },
  )

  it.each([
    ['OUTRO', 'outraDeficiencia'],
    ['OUTRA', 'outraDeficiencia'],
    ['OUTRO', 'outroProblemaSaude'],
    ['OUTRA', 'outroProblemaSaude'],
  ] as const)(
    'exige %s preenchido quando a opção de outro valor é selecionada',
    (opcaoOutro, campoDependente) => {
      const campoSelect =
        campoDependente === 'outraDeficiencia'
          ? 'qualDeficiencia'
          : 'qualProblemaSaude'
      const campoRadio =
        campoDependente === 'outraDeficiencia'
          ? 'criancaComDeficiencia'
          : 'criancaComProblemaSaude'
      const resultado = formSchema.safeParse({
        ...vazio,
        [campoRadio]: 'sim',
        [campoSelect]: [
          {
            value: opcaoOutro,
            label: opcaoOutro === 'OUTRA' ? 'Outra' : 'Outro',
          },
        ],
      })

      expect(resultado.success).toBe(false)
      if (resultado.success) return
      expect(resultado.error.issues.map((issue) => issue.path[0])).toContain(
        campoDependente,
      )
    },
  )

  it('aceita rascunho da rede com apenas os campos mínimos', () => {
    expect(formSchemaRascunho.safeParse(rascunhoRede).success).toBe(true)
  })

  it('exige saída e piscina ao finalizar estudante da rede sem respostas', () => {
    const resultado = formSchema.safeParse({
      ...vazio,
      grupo: 'BERCARIO_I',
      tipoEstudante: 'ESTUDANTE_DA_REDE',
      cpf: '12345678901',
      telefone1: '11999999999',
      email: 'ana@email.com',
      dreCodigoEol: 'dre',
      polo: 'polo',
      responsavelRetirada: '   ',
    })

    expect(resultado.success).toBe(false)
    if (resultado.success) return
    expect(resultado.error.issues.map((issue) => issue.path[0])).toEqual(
      expect.arrayContaining(['podeIrEmboraSozinho', 'autorizaUsoPiscina']),
    )
  })

  it('exige responsável pela retirada quando o estudante não sai sozinho', () => {
    const resultado = formSchema.safeParse({
      ...vazio,
      grupo: 'BERCARIO_I',
      tipoEstudante: 'ESTUDANTE_DA_REDE',
      cpf: '12345678901',
      telefone1: '11999999999',
      email: 'ana@email.com',
      dreCodigoEol: 'dre',
      polo: 'polo',
      podeIrEmboraSozinho: 'nao',
      responsavelRetirada: '   ',
    })

    expect(resultado.success).toBe(false)
    if (resultado.success) return
    expect(resultado.error.issues.map((issue) => issue.path[0])).toContain(
      'responsavelRetirada',
    )
  })

  it('aceita a finalização da rede com as respostas da seção', () => {
    expect(
      formSchema.safeParse({
        ...vazio,
        grupo: 'BERCARIO_I',
        tipoEstudante: 'ESTUDANTE_DA_REDE',
        nomeCompleto: 'Ana Souza',
        cpf: '12345678901',
        telefone1: '11999999999',
        email: 'ana@email.com',
        dreCodigoEol: 'dre',
        polo: 'polo',
        podeIrEmboraSozinho: 'nao',
        responsavelRetirada: 'Maria Fernanda Santos',
        autorizaUsoPiscina: 'sim',
        responsavelLegalRealizaInscricao: 'sim',
      }).success,
    ).toBe(true)
  })

  it('rejeita a finalização com idade igual ou superior a 15 anos', () => {
    const dataNascimento = `${new Date().getFullYear() - 16}-01-01`
    const resultado = formSchema.safeParse({
      ...vazio,
      dataNascimento,
    })

    expect(resultado.success).toBe(false)
    if (resultado.success) return
    expect(resultado.error.issues).toContainEqual(
      expect.objectContaining({
        path: ['dataNascimento'],
        message:
          'A data de nascimento informada excede a faixa etária permitida para participação no Recreio nas Férias.',
      }),
    )
  })

  it('rejeita idade acima da faixa permitida no rascunho', () => {
    const dataNascimento = `${new Date().getFullYear() - 16}-01-01`
    expect(
      formSchemaRascunho.safeParse({ ...rascunhoRede, dataNascimento }).success,
    ).toBe(false)
  })

  it.each([
    ['codigoEol', 'ESTUDANTE_DA_REDE', '123'],
    ['cpf', 'ESTUDANTE_DA_REDE', '123'],
    ['cpf', 'ESTUDANTE_EXTERNO', '11111111111'],
    ['cpf_participante', 'ESTUDANTE_EXTERNO', '11111111111'],
  ])('rejeita %s inválido no rascunho de %s', (campo, tipoEstudante, valor) => {
    const resultado = formSchemaRascunho.safeParse({
      ...vazio,
      tipoEstudante,
      [campo]: valor,
    })

    expect(resultado.error?.issues).toContainEqual(
      expect.objectContaining({ path: [campo] }),
    )
  })

  it('permite finalizar sem responsável pela retirada quando o estudante sai sozinho', () => {
    expect(
      formSchema.safeParse({
        ...vazio,
        ...externoProntoParaFinalizar,
        tipoEscola: 'ESTADUAL',
        podeIrEmboraSozinho: 'sim',
        responsavelRetirada: '',
      }).success,
    ).toBe(true)
  })

  it('aceita rascunho externo com apenas os campos mínimos', () => {
    expect(formSchemaRascunho.safeParse(rascunhoExterno).success).toBe(true)
  })

  it('exige saída e piscina ao finalizar estudante externo sem respostas', () => {
    const resultado = formSchema.safeParse({
      ...vazio,
      ...externoProntoParaFinalizar,
      tipoEscola: 'ESTADUAL',
      podeIrEmboraSozinho: '',
      responsavelRetirada: '   ',
      autorizaUsoPiscina: '',
    })

    expect(resultado.success).toBe(false)
    if (resultado.success) return
    expect(resultado.error.issues.map((issue) => issue.path[0])).toEqual(
      expect.arrayContaining(['podeIrEmboraSozinho', 'autorizaUsoPiscina']),
    )
  })

  it('exige tipo de escola ao finalizar estudante externo', () => {
    const resultado = formSchema.safeParse({
      ...vazio,
      ...externoProntoParaFinalizar,
    })

    expect(resultado.success).toBe(false)
    if (resultado.success) return
    expect(resultado.error.issues.map((issue) => issue.path[0])).toEqual([
      'tipoEscola',
    ])
    expect(resultado.error.issues[0]?.message).toBe('Este campo é obrigatório.')
  })

  it.each(['ESTADUAL', 'PARTICULAR'] as const)(
    'aceita %s ao finalizar estudante externo',
    (tipoEscola) => {
      expect(
        formSchema.safeParse({
          ...vazio,
          ...externoProntoParaFinalizar,
          tipoEscola,
        }).success,
      ).toBe(true)
    },
  )

  it.each([
    ['unidadeEducacional', { unidadeEducacional: '' }],
    ['nomeTurma', { nomeTurma: '   ' }],
    ['ano', { ano: '' }],
  ] as const)(
    'exige %s ao finalizar estudante externo',
    (campo, valorVazio) => {
      const resultado = formSchema.safeParse({
        ...vazio,
        ...externoProntoParaFinalizar,
        tipoEscola: 'ESTADUAL',
        ...valorVazio,
      })

      expect(resultado.success).toBe(false)
      if (resultado.success) return
      expect(resultado.error.issues.map((issue) => issue.path[0])).toEqual([
        campo,
      ])
      expect(resultado.error.issues[0]?.message).toBe(
        'Este campo é obrigatório.',
      )
    },
  )

  it.each([rascunhoRede, rascunhoExterno])(
    'exige nome e CPF no rascunho de $tipoEstudante quando a resposta é Não',
    (rascunho) => {
      const resultado = formSchemaRascunho.safeParse({
        ...rascunho,
        responsavelLegalRealizaInscricao: 'nao',
        responsavelPelaInscricaoNome: '   ',
        responsavelPelaInscricaoCpf: '',
      })

      expect(resultado.error?.issues.map((issue) => issue.path[0])).toEqual([
        'responsavelPelaInscricaoNome',
        'responsavelPelaInscricaoCpf',
      ])
    },
  )

  it.each(['123', '11111111111'])(
    'rejeita CPF inválido de quem inscreve no rascunho (%s)',
    (cpf) => {
      const resultado = formSchemaRascunho.safeParse({
        ...rascunhoExterno,
        responsavelLegalRealizaInscricao: 'nao',
        responsavelPelaInscricaoNome: 'Tia Ana',
        responsavelPelaInscricaoCpf: cpf,
      })

      expect(resultado.error?.issues).toContainEqual(
        expect.objectContaining({
          path: ['responsavelPelaInscricaoCpf'],
          message: 'Informe um CPF válido.',
        }),
      )
    },
  )

  it.each(['BERCARIO_I', 'BERCARIO_II', 'MINI_GRUPO_I', 'MINI_GRUPO_II'])(
    'exige que o responsável legal faça a inscrição em %s, dentro e fora da rede',
    (grupo) => {
      for (const tipoEstudante of [
        'ESTUDANTE_DA_REDE',
        'ESTUDANTE_EXTERNO',
      ] as const) {
        for (const resposta of ['', 'nao'] as const) {
          const resultado = formSchema.safeParse({
            ...vazio,
            grupo,
            tipoEstudante,
            responsavelLegalRealizaInscricao: resposta,
          })

          expect(resultado.success).toBe(false)
          if (resultado.success) return
          expect(resultado.error.issues).toContainEqual(
            expect.objectContaining({
              path: ['responsavelLegalRealizaInscricao'],
              message: MENSAGEM_RESPONSAVEL_LEGAL_OBRIGATORIO,
            }),
          )
        }
      }
    },
  )

  it.each(['ESTUDANTE_DA_REDE', 'ESTUDANTE_EXTERNO'] as const)(
    'exige a pergunta ao finalizar %s fora dos agrupamentos infantis',
    (tipoEstudante) => {
      const resultado = formSchema.safeParse({
        ...vazio,
        grupo: 'QUATRO_A_14_ANOS',
        tipoEstudante,
        responsavelLegalRealizaInscricao: '',
      })

      expect(resultado.success).toBe(false)
      if (resultado.success) return
      expect(resultado.error.issues).toContainEqual(
        expect.objectContaining({
          path: ['responsavelLegalRealizaInscricao'],
          message: 'Este campo é obrigatório.',
        }),
      )
    },
  )

  it('exige nome e CPF quando outra pessoa faz a inscrição', () => {
    const resultado = formSchema.safeParse({
      ...vazio,
      ...externoProntoParaFinalizar,
      tipoEscola: 'ESTADUAL',
      responsavelLegalRealizaInscricao: 'nao',
      responsavelPelaInscricaoNome: '   ',
      responsavelPelaInscricaoCpf: '',
    })

    expect(resultado.success).toBe(false)
    if (resultado.success) return
    expect(resultado.error.issues.map((issue) => issue.path[0])).toEqual([
      'responsavelPelaInscricaoNome',
      'responsavelPelaInscricaoCpf',
    ])
  })

  it('rejeita CPF inválido de quem inscreve', () => {
    const resultado = formSchema.safeParse({
      ...vazio,
      ...externoProntoParaFinalizar,
      tipoEscola: 'ESTADUAL',
      responsavelLegalRealizaInscricao: 'nao',
      responsavelPelaInscricaoNome: 'Tia Ana',
      responsavelPelaInscricaoCpf: '11111111111',
    })

    expect(resultado.success).toBe(false)
    if (resultado.success) return
    expect(resultado.error.issues).toEqual([
      expect.objectContaining({
        path: ['responsavelPelaInscricaoCpf'],
        message: 'Informe um CPF válido.',
      }),
    ])
  })

  it('aceita nome e CPF quando outra pessoa faz a inscrição', () => {
    expect(
      formSchema.safeParse({
        ...vazio,
        ...externoProntoParaFinalizar,
        tipoEscola: 'ESTADUAL',
        responsavelLegalRealizaInscricao: 'nao',
        responsavelPelaInscricaoNome: 'Tia Ana',
        responsavelPelaInscricaoCpf: '11144477735',
      }).success,
    ).toBe(true)
  })

  it.each([
    ['rascunho', formSchemaRascunho, 'participante', 'cpf_participante'],
    ['finalização', formSchema, 'participante', 'cpf_participante'],
    ['rascunho', formSchemaRascunho, 'responsável legal', 'cpf'],
    ['finalização', formSchema, 'responsável legal', 'cpf'],
  ] as const)(
    '%s rejeita CPF de quem inscreve igual ao do %s',
    (_, schema, pessoa, campo) => {
      const resultado = schema.safeParse({
        ...vazio,
        ...externoProntoParaFinalizar,
        tipoEscola: 'ESTADUAL',
        responsavelLegalRealizaInscricao: 'nao',
        responsavelPelaInscricaoNome: 'Tia Ana',
        responsavelPelaInscricaoCpf: externoProntoParaFinalizar[campo],
      })

      expect(resultado.error?.issues).toContainEqual(
        expect.objectContaining({
          path: ['responsavelPelaInscricaoCpf'],
          message:
            pessoa === 'responsável legal'
              ? 'Você marcou "Não", mas informou o CPF do responsável legal. Informe o CPF de quem está realizando a inscrição.'
              : 'O CPF do responsável pela inscrição não pode ser igual ao CPF do participante.',
        }),
      )
    },
  )

  it('aceita sim ao finalizar estudante da rede fora dos agrupamentos infantis', () => {
    expect(
      formSchema.safeParse({
        ...vazio,
        grupo: 'QUATRO_A_14_ANOS',
        tipoEstudante: 'ESTUDANTE_DA_REDE',
        nomeCompleto: 'Ana Souza',
        cpf: '12345678901',
        telefone1: '11999999999',
        email: 'ana@email.com',
        dreCodigoEol: 'dre',
        polo: 'polo',
        podeIrEmboraSozinho: 'nao',
        responsavelRetirada: 'Maria Souza',
        autorizaUsoPiscina: 'sim',
        responsavelLegalRealizaInscricao: 'sim',
      }).success,
    ).toBe(true)
  })
})
