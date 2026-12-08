import { render, screen } from '@testing-library/react'
import { useForm } from 'react-hook-form'
import { describe, expect, it } from 'vitest'
import type { FormValues } from '../schema'
import { DeclaracaoConsentimentoLGPD } from './index'

function renderDeclaracao(aceitouTermoLgpd: boolean) {
  function FormularioTeste() {
    const form = useForm<FormValues>({
      defaultValues: { aceitouTermoLgpd },
    })

    return (
      <DeclaracaoConsentimentoLGPD
        control={form.control}
        setValue={form.setValue}
      />
    )
  }

  return render(<FormularioTeste />)
}

describe('DeclaracaoConsentimentoLGPD', () => {
  it.each([false, true])(
    'exibe a declaração e reflete o consentimento %s do formulário',
    (aceitouTermoLgpd) => {
      renderDeclaracao(aceitouTermoLgpd)

      expect(
        screen.getByText(/declaro que estou realizando este cadastro/i),
      ).toBeInTheDocument()
      expect(
        screen.getByText(
          /os dados serão utilizados durante todas as atividades/i,
        ),
      ).toBeInTheDocument()
      expect(
        screen.getByText(/lei nº 13\.709\/2018 \(lgpd\)/i),
      ).toBeInTheDocument()

      const checkbox = screen.getByRole('checkbox', {
        name: /li e estou ciente da declaração acima/i,
      })
      expect(checkbox).toBeDisabled()
      expect(checkbox).toHaveAttribute('aria-checked', String(aceitouTermoLgpd))
    },
  )
})
