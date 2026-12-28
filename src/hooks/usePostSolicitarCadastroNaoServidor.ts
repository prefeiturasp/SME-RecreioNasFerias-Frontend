import { useMutation } from '@tanstack/react-query'
import { solicitarCadastroNaoServidor } from '@/services/solicitacaoCadastroNaoServidor/solicitarCadastroNaoServidor'
import type { SolicitacaoCadastroNaoServidor } from '@/services/solicitacaoCadastroNaoServidor/types'

export function usePostSolicitarCadastroNaoServidor() {
  return useMutation({
    mutationFn: (dados: SolicitacaoCadastroNaoServidor) =>
      solicitarCadastroNaoServidor(dados),
  })
}
