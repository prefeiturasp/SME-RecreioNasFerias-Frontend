import { obterPerfilUsuario } from '@/services/autenticacao'

export function usePermissoesUsuario() {
  const perfil = obterPerfilUsuario()
  const permissoes = perfil?.permissoes

  return {
    possuiPermissao: (codigo: string) => permissoes?.includes(codigo) ?? false,
    possuiAlgumPerfil: (perfis: readonly string[]) =>
      perfis.some((codigo) => perfil?.perfis.includes(codigo)),
  }
}
