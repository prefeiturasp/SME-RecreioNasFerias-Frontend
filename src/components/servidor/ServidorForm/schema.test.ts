import { describe, expect, it } from 'vitest'
import formSchema from './schema'

const MENSAGEM_OBRIGATORIA = 'Este campo é obrigatório.'

const dadosValidos = {
  rf: '1234567',
  nomeCompleto: 'Rosane da Silva Soares',
  unidadeLotacao: 'POLO CIDADE DE GENEBRA',
  cargo: 'Coordenadora Pedagógica',
  email: 'rosane.soares@edu.sme.prefeitura.sp.gov.br',
  cpf: '12345678901',
  tipoPerfil: 'GESTOR_DICEU',
}

describe('ServidorForm schema', () => {
  it('aceita o cadastro quando a consulta preencheu os campos e há perfil', () => {
    expect(formSchema.safeParse(dadosValidos).success).toBe(true)
  })

  it('aceita e-mail preenchido sem exigir formato', () => {
    expect(
      formSchema.safeParse({ ...dadosValidos, email: 'contato' }).success,
    ).toBe(true)
  })

  it('rejeita RF com mais de 7 dígitos ou com letra', () => {
    expect(
      formSchema.safeParse({ ...dadosValidos, rf: '12345678' }).success,
    ).toBe(false)
    expect(
      formSchema.safeParse({ ...dadosValidos, rf: '12a4567' }).success,
    ).toBe(false)
  })

  it('rejeita campos vazios ou só com espaços', () => {
    const resultado = formSchema.safeParse({
      rf: ' ',
      nomeCompleto: '',
      unidadeLotacao: '',
      cargo: '',
      email: '  ',
      cpf: '',
      tipoPerfil: '',
    })

    expect(resultado.success).toBe(false)
    if (resultado.success) return

    expect(resultado.error.issues).toHaveLength(7)
    expect(
      resultado.error.issues.every(
        (issue) => issue.message === MENSAGEM_OBRIGATORIA,
      ),
    ).toBe(true)
  })
})
