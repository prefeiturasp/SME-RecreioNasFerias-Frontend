import { api } from '@/services/api/http'
import type {
  SolicitacaoCadastroNaoServidor,
  SolicitacaoCadastroNaoServidorResponse,
} from './types'

export async function solicitarCadastroNaoServidor(
  dados: SolicitacaoCadastroNaoServidor,
): Promise<SolicitacaoCadastroNaoServidorResponse> {
  const { data } = await api.post(
    '/api/v1/solicitacoes-cadastro/nao-servidor/',
    dados,
  )
  return data
}
