import { z } from 'zod'

const MENSAGEM_OBRIGATORIA = 'Este campo é obrigatório.'

const campoObrigatorio = z.string().trim().min(1, MENSAGEM_OBRIGATORIA)

const formSchema = z.object({
  rf: campoObrigatorio,
  nomeCompleto: campoObrigatorio,
  unidadeLotacao: campoObrigatorio,
  cargo: campoObrigatorio,
  email: campoObrigatorio,
  cpf: campoObrigatorio,
  tipoPerfil: campoObrigatorio,
})

export type FormValues = z.infer<typeof formSchema>

export default formSchema
