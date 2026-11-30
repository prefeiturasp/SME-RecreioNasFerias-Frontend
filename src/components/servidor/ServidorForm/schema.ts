import { z } from 'zod'

const MENSAGEM_OBRIGATORIA = 'Este campo é obrigatório.'
const MENSAGEM_RF = 'Informe um RF com até 7 dígitos.'

const campoObrigatorio = z.string().trim().min(1, MENSAGEM_OBRIGATORIA)

const formSchema = z.object({
  rf: z.string().trim().superRefine((valor, contexto) => {
    if (!valor) {
      contexto.addIssue({
        code: 'custom',
        message: MENSAGEM_OBRIGATORIA,
      })
      return
    }
    if (!/^\d{1,7}$/.test(valor)) {
      contexto.addIssue({
        code: 'custom',
        message: MENSAGEM_RF,
      })
    }
  }),
  nomeCompleto: campoObrigatorio,
  unidadeLotacao: campoObrigatorio,
  cargo: campoObrigatorio,
  email: campoObrigatorio,
  cpf: campoObrigatorio,
  tipoPerfil: campoObrigatorio,
})

export type FormValues = z.infer<typeof formSchema>

export default formSchema
