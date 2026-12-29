import { obterPerfilUsuario, type Permissao } from '@/services/autenticacao'

export function usePermissoesUsuario() {
  const perfil = obterPerfilUsuario()

  function possuiPermissao(permissao: Permissao) {
    if (!perfil) return false
    if (typeof permissao === 'string') {
      return perfil.permissoes.includes(permissao)
    }
    return permissao.perfis.some((codigo) => perfil.perfis.includes(codigo))
  }

  return {
    possuiPermissao,
  }
}
