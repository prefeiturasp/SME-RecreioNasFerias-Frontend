import { api } from '../api/http'
import type {
  ParametrosPendencias,
  SolicitacoesCadastroPaginadas,
} from './types'

export async function listarSolicitacoesCadastroNaoServidor(
  params: ParametrosPendencias,
): Promise<SolicitacoesCadastroPaginadas> {
  const { data } = await api.get<SolicitacoesCadastroPaginadas>(
    '/api/v1/solicitacoes-cadastro/nao-servidor/',
    { params: { ...params, status: 'pendente_analise' } },
  )
  return data
}
