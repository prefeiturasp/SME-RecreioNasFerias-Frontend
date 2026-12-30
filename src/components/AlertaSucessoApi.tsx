import type { ReactNode } from 'react'

import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { cn } from '@/lib/utils'

export type AlertaSucessoApiProps = {
  readonly titulo: ReactNode
  readonly descricao?: ReactNode
  readonly icone?: ReactNode
  readonly className?: string
}

export function AlertaSucessoApi({
  titulo,
  descricao,
  icone,
  className,
}: Readonly<AlertaSucessoApiProps>) {
  return (
    <Alert
      role="status"
      className={cn(
        'flex w-full max-w-130 flex-col items-center gap-2 rounded-md border-emerald-300 bg-emerald-100 px-4 py-4 text-center text-emerald-950',
        className,
      )}
    >
      <AlertTitle className="line-clamp-none flex min-h-0 items-center justify-center gap-3 text-lg leading-snug font-bold tracking-normal">
        {icone && (
          <span aria-hidden="true" className="flex shrink-0">
            {icone}
          </span>
        )}
        {titulo}
      </AlertTitle>

      {descricao && (
        <AlertDescription className="block max-w-108 text-base leading-snug text-emerald-950">
          {descricao}
        </AlertDescription>
      )}
    </Alert>
  )
}
