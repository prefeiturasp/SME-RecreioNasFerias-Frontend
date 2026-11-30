import { beforeEach, describe, expect, it, vi } from 'vitest'
import { api } from '../api/http'
import { consultarServidorPorRf } from './consultarServidorPorRf'
import type { ServidorConsultado } from './types'

vi.mock('../api/http', () => ({
  api: { get: vi.fn(), post: vi.fn(), put: vi.fn() },
}))

const apiGetMock = vi.mocked(api.get)

const respostaConsultaExemplo: ServidorConsultado = {
  rf: '8080640',
  nome_completo: 'ANA SILVA',
  unidade_lotacao: 'COCEU',
  cargo: {
    codigo_cargo: 2640,
    descricao_cargo: 'ASSISTENTE TECNICO DE EDUCACAO I',
  },
  email: 'ana@example.org',
  cpf: '12345678901',
}

describe('consultarServidorPorRf', () => {
  beforeEach(() => {
    apiGetMock.mockReset()
  })

  it('busca o servidor pelo RF e devolve a resposta da API', async () => {
    apiGetMock.mockResolvedValue({ data: respostaConsultaExemplo })

    await expect(consultarServidorPorRf('8080640')).resolves.toEqual(
      respostaConsultaExemplo,
    )

    expect(apiGetMock).toHaveBeenCalledTimes(1)
    expect(apiGetMock).toHaveBeenCalledWith('/api/v1/servidores/consulta/', {
      params: { rf: '8080640' },
    })
  })

  it('devolve cargo nulo quando a API não traz cargo', async () => {
    const semCargo: ServidorConsultado = {
      ...respostaConsultaExemplo,
      cargo: null,
    }
    apiGetMock.mockResolvedValue({ data: semCargo })

    await expect(consultarServidorPorRf('8080640')).resolves.toEqual(semCargo)
  })

  it('lança erro quando a API retorna falha na consulta', async () => {
    apiGetMock.mockRejectedValue({
      response: {
        status: 404,
        data: {
          detalhe: 'Não foi possível encontrar o servidor com o RF informado.',
        },
      },
    })

    await expect(consultarServidorPorRf('0000000')).rejects.toMatchObject({
      response: {
        data: {
          detalhe: 'Não foi possível encontrar o servidor com o RF informado.',
        },
      },
    })
  })

  it('não inventa mensagem quando o corpo de erro está vazio', async () => {
    apiGetMock.mockRejectedValue({ response: { status: 500, data: {} } })

    await expect(consultarServidorPorRf('8080640')).rejects.toMatchObject({
      response: { data: {} },
    })
  })
})
