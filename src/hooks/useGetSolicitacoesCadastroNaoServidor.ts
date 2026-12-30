import { useQuery } from '@tanstack/react-query'
import { listarSolicitacoesCadastroNaoServidor } from '@/services/gestaoNaoServidor/listarSolicitacoesCadastroNaoServidor'
import { useGestaoNaoServidorStore } from '@/stores/useGestaoNaoServidorStore'
import { useShallow } from 'zustand/react/shallow'

export function useGetSolicitacoesCadastroNaoServidor() {
  const { filtrosAplicados, paginaAtual, itensPorPagina } =
    useGestaoNaoServidorStore(
      useShallow((estado) => ({
        filtrosAplicados: estado.filtrosAplicados,
        paginaAtual: estado.paginaAtual,
        itensPorPagina: estado.itensPorPagina,
      })),
    )

  const filtrosPreenchidos = Object.fromEntries(
    Object.entries(filtrosAplicados).filter(([, valor]) => valor !== ''),
  )
  const parametrosComPaginacao = {
    ...filtrosPreenchidos,
    page: paginaAtual,
    page_size: itensPorPagina,
  }

  return useQuery({
    queryKey: ['solicitacoes-nao-servidor', parametrosComPaginacao],
    queryFn: () =>
      listarSolicitacoesCadastroNaoServidor(parametrosComPaginacao),
  })
}
