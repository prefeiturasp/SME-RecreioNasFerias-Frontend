import { useMutation } from '@tanstack/react-query'
import { consultarServidorPorRf } from '@/services/servidor/consultarServidorPorRf'

export function useGetServidorPorRf() {
  return useMutation({ mutationFn: consultarServidorPorRf })
}

export default useGetServidorPorRf
