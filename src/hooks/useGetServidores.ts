import { useQuery } from '@tanstack/react-query'
import { listarServidores } from '@/services/servidor/listarServidores'
import { useServidoresStore } from '@/stores/useServidoresStore'
import { useShallow } from 'zustand/react/shallow'

export function useGetServidores() {
  const { filtrosAplicados, paginaAtual, itensPorPagina } = useServidoresStore(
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
    queryKey: ['servidores', parametrosComPaginacao],
    queryFn: () => listarServidores(parametrosComPaginacao),
  })
}

export default useGetServidores
