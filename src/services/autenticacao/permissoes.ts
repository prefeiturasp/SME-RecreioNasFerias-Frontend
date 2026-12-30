const perfisEdicaoSolicitacoes = ['ADMINISTRADOR_COCEU'] as const

export type Permissao = string | { perfis: readonly string[] }

export const PERMISSOES = {
  visualizarEdicoes: 'core.visualizar_edicoes',
  criarEdicoes: 'core.criar_edicoes',
  editarEdicoes: 'core.editar_edicoes',
  visualizarDefinicoesPolos: 'core.visualizar_definicoes_polos',
  visualizarPolos: 'core.visualizar_polos',
  criarPolos: 'core.criar_polos',
  editarPolos: 'core.editar_polos',
  visualizarUsuarios: 'core.visualizar_usuarios',
  criarUsuarios: 'core.criar_usuarios',
  editarUsuarios: 'core.editar_usuarios',
  visualizarInscricoesParticipantes: 'core.visualizar_inscricoes_participantes',
  criarInscricoesParticipantes: 'core.criar_inscricoes_participantes',
  editarInscricoesParticipantes: 'core.editar_inscricoes_participantes',
  visualizarSolicitacoesCadastro: {
    perfis: [...perfisEdicaoSolicitacoes, 'GESTOR_DICEU'],
  },
  editarSolicitacoesCadastro: { perfis: perfisEdicaoSolicitacoes },
} as const satisfies Record<string, Permissao>
