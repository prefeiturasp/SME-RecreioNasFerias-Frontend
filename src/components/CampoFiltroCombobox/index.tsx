import type { ReactNode } from 'react'

import {
  Combobox,
  ComboboxCollection,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from '../ui/combobox'
import { Label } from '../ui/label'
import { cn } from '@/lib/utils'

export type OpcaoFiltroCombobox = {
  value: string
  label: string
}

type CampoFiltroComboboxProps = {
  id: string
  rotulo: string
  placeholder: string
  valor: string
  opcoes: OpcaoFiltroCombobox[]
  onValorChange: (valor: string) => void
  disabled?: boolean
  ariaInvalid?: boolean
  onBlur?: () => void
  labelClassName?: string
  labelAccessory?: ReactNode
  mensagemVazia?: string
}

export function CampoFiltroCombobox({
  id,
  rotulo,
  placeholder,
  valor,
  opcoes,
  onValorChange,
  disabled = false,
  ariaInvalid,
  onBlur,
  labelClassName,
  labelAccessory,
  mensagemVazia = 'Nenhuma opção encontrada.',
}: Readonly<CampoFiltroComboboxProps>) {
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <div className="flex w-fit items-center gap-1">
        <Label htmlFor={id} className={cn('font-bold', labelClassName)}>
          {rotulo}
        </Label>
        {labelAccessory}
      </div>
      <Combobox
        items={opcoes}
        value={opcoes.find((opcao) => opcao.value === valor) ?? null}
        onValueChange={(opcao) => onValorChange(opcao?.value ?? '')}
        itemToStringLabel={(opcao) => opcao.label}
      >
        <ComboboxInput
          id={id}
          placeholder={placeholder}
          showClear
          disabled={disabled}
          aria-invalid={ariaInvalid}
          onBlur={onBlur}
          className="h-10! rounded-sm border-input-border-muted"
        />
        <ComboboxContent>
          <ComboboxList>
            <ComboboxEmpty>{mensagemVazia}</ComboboxEmpty>
            <ComboboxCollection>
              {(opcao) => (
                <ComboboxItem key={opcao.value} value={opcao}>
                  {opcao.label}
                </ComboboxItem>
              )}
            </ComboboxCollection>
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    </div>
  )
}
