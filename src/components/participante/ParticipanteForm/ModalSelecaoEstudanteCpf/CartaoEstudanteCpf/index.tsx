import { Label } from '@/components/ui/label'
import { RadioGroupItem } from '@/components/ui/radio-group'
import { formatarDataBr } from '@/lib/formatarPeriodo'
import { cn } from '@/lib/utils'
import type { EstudanteCpf } from '@/services/inscricao/types'

type CartaoEstudanteCpfProps = {
  estudante: EstudanteCpf
  onSelecionar: (codigoEol: string) => void
}

export function CartaoEstudanteCpf({
  estudante,
  onSelecionar,
}: Readonly<CartaoEstudanteCpfProps>) {
  const idRadio = `estudante-cpf-${estudante.codigo_eol}`

  return (
    <Label
      htmlFor={idRadio}
      onClick={() => {
        if (estudante.selecionavel) {
          onSelecionar(estudante.codigo_eol)
        }
      }}
      className={cn(
        'flex flex-col items-stretch gap-1 rounded-lg border border-input-border-muted p-4 font-normal',
        estudante.selecionavel ? 'cursor-pointer' : 'cursor-default',
      )}
    >
      <span className="flex items-start justify-between gap-4">
        <span className="font-semibold text-foreground">
          {estudante.nome_participante}
        </span>
        <RadioGroupItem
          id={idRadio}
          value={estudante.codigo_eol}
          disabled={!estudante.selecionavel}
          aria-label={estudante.nome_participante}
          className="mt-0.5 size-5"
        />
      </span>
      <span>
        <span className="text-sm leading-none font-normal text-[#666666]">
          Código EOL:{' '}
        </span>
        <span className="text-base leading-none font-normal text-[#333333]">
          {estudante.codigo_eol}
        </span>
      </span>
      <span className="flex items-center justify-between gap-2.5">
        <span>
          <span className="text-sm leading-none font-normal text-[#666666]">
            Data de nascimento:{' '}
          </span>
          <span className="text-base leading-none font-normal text-[#333333]">
            {formatarDataBr(estudante.data_nascimento)}
          </span>
        </span>
        <span
          className={
            estudante.selecionavel
              ? 'inline-flex h-6 shrink-0 items-center rounded-full border border-[#5EE9B5] bg-[#D0FAE5] px-2 text-xs font-medium text-emerald-700'
              : 'inline-flex h-6 shrink-0 items-center rounded-full border border-input-border-muted bg-main-background px-2 text-xs font-medium text-muted-foreground'
          }
        >
          {estudante.situacao}
        </span>
      </span>
    </Label>
  )
}
