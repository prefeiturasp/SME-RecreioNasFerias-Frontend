import { useQuery } from '@tanstack/react-query'
import { listarTiposPerfil } from '@/services/servidor/listarTiposPerfil'

export function useGetTiposPerfil() {
  return useQuery({
    queryKey: ['tiposPerfil'],
    queryFn: () => listarTiposPerfil(),
  })
}
