import { api } from '../api/http'

export async function atualizarPerfilSolicitacao(
  uuid: string,
  perfil: string,
): Promise<void> {
  await api.patch(`/api/v1/solicitacoes-cadastro/nao-servidor/${uuid}/`, {
    perfil_requerido: perfil,
  })
}
