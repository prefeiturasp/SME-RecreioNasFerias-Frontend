import { useMutation } from '@tanstack/react-query'
import { cadastrarServidor } from '@/services/servidor/cadastrarServidor'

export function usePostServidor() {
  return useMutation({ mutationFn: cadastrarServidor })
}

export default usePostServidor
