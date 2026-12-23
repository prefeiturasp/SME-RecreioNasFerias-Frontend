import { beforeEach, describe, expect, it, vi } from 'vitest'
import { api } from '../api/http'
import { cadastrarServidor } from './cadastrarServidor'
import type { DadosCadastroServidor, ServidorCadastrado } from './types'

vi.mock('../api/http', () => ({
  api: { get: vi.fn(), post: vi.fn(), put: vi.fn() },
}))

const apiPostMock = vi.mocked(api.post)

const dadosCadastroExemplo: DadosCadastroServidor = {
  rf: ' 7070707 ',
  tipoPerfil: 'GESTOR_DICEU',
}

const respostaCadastroExemplo: ServidorCadastrado = {
  uuid: '3fa85f64-5717-4562-b3fc-2c963f66afa6',
  rf: '7070707',
  nome_completo: 'ANA SILVA',
  email: 'ana@example.org',
  cpf: '12345678901',
  is_active: true,
  unidade_lotacao: 'COCEU',
  cargo: {
    uuid: '11111111-1111-1111-1111-111111111111',
    codigo_cargo: 2640,
    descricao_cargo: 'ASSISTENTE TECNICO DE EDUCACAO I',
  },
  perfis: [{ codigo: 'GESTOR_DICEU', nome: 'Gestor DICEU' }],
}

describe('cadastrarServidor', () => {
  beforeEach(() => {
    apiPostMock.mockReset()
  })

  it('envia o RF e o perfil e retorna o servidor criado', async () => {
    apiPostMock.mockResolvedValue({ data: respostaCadastroExemplo })

    await expect(cadastrarServidor(dadosCadastroExemplo)).resolves.toEqual(
      respostaCadastroExemplo,
    )

    expect(apiPostMock).toHaveBeenCalledTimes(1)
    expect(apiPostMock).toHaveBeenCalledWith('/api/v1/servidores/', {
      rf: '7070707',
      tipo_perfil: 'GESTOR_DICEU',
    })
  })

  it('lança erro quando a API retorna falha no cadastro', async () => {
    apiPostMock.mockRejectedValue({
      response: {
        status: 400,
        data: { detalhe: 'Já existe servidor cadastrado com este RF.' },
      },
    })

    await expect(cadastrarServidor(dadosCadastroExemplo)).rejects.toMatchObject(
      {
        response: {
          data: {
            detalhe: 'Já existe servidor cadastrado com este RF.',
          },
        },
      },
    )
  })

  it('não inventa mensagem quando o corpo de erro está vazio', async () => {
    apiPostMock.mockRejectedValue({ response: { status: 500, data: {} } })

    await expect(cadastrarServidor(dadosCadastroExemplo)).rejects.toMatchObject(
      {
        response: { data: {} },
      },
    )
  })
})
