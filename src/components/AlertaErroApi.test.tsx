import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'

import { AlertaErroApi } from './AlertaErroApi'

function criarErro(mensagem: string) {
  return { response: { data: { detalhe: mensagem } } }
}

describe('AlertaErroApi', () => {
  it('mantém o alerta atual para mensagens de uma linha', () => {
    render(<AlertaErroApi erro={criarErro('Falha ao salvar.')} />)

    expect(screen.getByRole('alert')).toHaveTextContent('Falha ao salvar.')
    expect(screen.queryByRole('heading')).not.toBeInTheDocument()
    expect(screen.queryByTestId('icone-alerta')).not.toBeInTheDocument()
  })

  it('não altera mensagens multilinha sem a opção de separação', () => {
    render(<AlertaErroApi erro={criarErro('Título\nDescrição da mensagem.')} />)

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Título Descrição da mensagem.',
    )
    expect(
      screen.getByRole('alert').querySelector('[data-slot="alert-title"]'),
    ).not.toBeInTheDocument()
  })

  it('separa título e descrição e exibe o ícone quando solicitado', () => {
    render(
      <AlertaErroApi
        erro={criarErro(
          'Já existe uma conta com este CPF\nCaso não lembre sua senha, retorne à etapa anterior.',
        )}
        icone={<svg data-testid="icone-alerta" aria-hidden="true" />}
        separarTituloDescricao
      />,
    )

    expect(
      screen.getByText('Já existe uma conta com este CPF'),
    ).toHaveAttribute('data-slot', 'alert-title')
    expect(
      screen.getByText('Caso não lembre sua senha, retorne à etapa anterior.'),
    ).toHaveAttribute('data-slot', 'alert-description')
    expect(screen.getByTestId('icone-alerta')).toBeInTheDocument()
  })
})
