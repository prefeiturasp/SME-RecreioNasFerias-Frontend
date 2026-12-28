import { z } from 'zod'

import { validarCpf } from '@/utils/mascarasEntrada'

export const PERFIS_ACESSO_SOLICITACAO = [
  { value: 'USUARIO_UE', label: 'Rede Parceira' },
  { value: 'GESTOR_POLO', label: 'Gestor de Polo' },
] as const

const mensagemObrigatoria = 'Este campo é obrigatório.'

const campoObrigatorio = z.string().trim().min(1, mensagemObrigatoria)
const perfisAcessoPermitidos = new Set<string>(
  PERFIS_ACESSO_SOLICITACAO.map((perfil) => perfil.value),
)

const formSchema = z.object({
  nomeCompleto: campoObrigatorio.refine(
    (nome) => nome.split(/\s+/).length >= 2,
    'Informe seu nome completo.',
  ),
  cpf: campoObrigatorio.refine(validarCpf, 'Informe um CPF válido.'),
  email: campoObrigatorio.pipe(z.email('Informe um e-mail válido.')),
  dre: campoObrigatorio,
  unidadeLotacao: campoObrigatorio,
  perfilAcesso: campoObrigatorio.refine(
    (perfil) => perfil === '' || perfisAcessoPermitidos.has(perfil),
    'Selecione um perfil de acesso válido.',
  ),
})

export type FormValues = z.infer<typeof formSchema>

export default formSchema
