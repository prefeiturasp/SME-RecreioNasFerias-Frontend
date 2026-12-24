import { Label } from '@/components/ui/label'
import { RadioGroupItem } from '@/components/ui/radio-group'
import { formatarDataBr } from '@/lib/formatarPeriodo'
import type { EstudanteCpf } from '@/services/inscricao/types'

type CartaoEstudanteCpfProps = {
  estudante: EstudanteCpf
}

export function CartaoEstudanteCpf({
  estudante,
}: Readonly<CartaoEstudanteCpfProps>) {
  const idRadio = `estudante-cpf-${estudante.codigo_eol}`

  return (
    <Label
      htmlFor={idRadio}
      className="flex cursor-pointer items-start justify-between gap-4 rounded-md border border-border p-4 font-normal"
    >
      <span className="flex flex-col gap-1">
        <span className="font-bold text-foreground">
          {estudante.nome_participante}
        </span>
        <span className="text-sm text-muted-foreground">
          Código EOL: {estudante.codigo_eol}
        </span>
        <span className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
          Data de nascimento: {formatarDataBr(estudante.data_nascimento)}
          <span
            className={
              estudante.selecionavel
                ? 'rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-medium text-emerald-700'
                : 'rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground'
            }
          >
            {estudante.situacao}
          </span>
        </span>
      </span>
      <RadioGroupItem
        id={idRadio}
        value={estudante.codigo_eol}
        disabled={!estudante.selecionavel}
        aria-label={estudante.nome_participante}
        className="mt-1"
      />
    </Label>
  )
}
