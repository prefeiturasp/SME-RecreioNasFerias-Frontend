import type { ComponentProps, ReactNode } from 'react'

import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { cn } from '@/lib/utils'
import { extrairMensagemDeErro } from '@/services/api/extrairMensagemDeErro'

type AlertaErroApiProps = Omit<
  ComponentProps<typeof Alert>,
  'children' | 'variant'
> & {
  erro?: unknown
  titulo?: ReactNode
  descricao?: ReactNode
  icone?: ReactNode
  separarTituloDescricao?: boolean
}

export function AlertaErroApi({
  erro,
  titulo: tituloInformado,
  descricao: descricaoInformada,
  icone,
  separarTituloDescricao = false,
  className,
  ...props
}: AlertaErroApiProps) {
  const mensagem = extrairMensagemDeErro(erro)
  const [primeiraLinha = '', ...linhasRestantes] = separarTituloDescricao
    ? mensagem.split(/\r?\n/)
    : []

  const titulo =
    tituloInformado ??
    (linhasRestantes.length > 0 ? primeiraLinha.trim() : undefined)
  const descricao =
    descricaoInformada ??
    (linhasRestantes.length > 0 ? linhasRestantes.join('\n').trim() : mensagem)

  if (!titulo && !descricao) {
    return null
  }

  return (
    <Alert
      className={cn(
        'flex w-full flex-col items-center gap-1 rounded-md border-red-300 bg-red-100 px-4 py-4 text-center text-red-900',
        className,
      )}
      {...props}
    >
      {titulo && (
        <AlertTitle className="line-clamp-none flex min-h-0 items-center justify-center gap-3 leading-snug font-semibold tracking-normal text-base">
          {icone}
          {titulo}
        </AlertTitle>
      )}

      {descricao && (
        <AlertDescription
          className={cn(
            'block max-w-104 leading-snug text-red-900',
            separarTituloDescricao && 'whitespace-pre-line',
          )}
        >
          {descricao}
        </AlertDescription>
      )}
    </Alert>
  )
}
