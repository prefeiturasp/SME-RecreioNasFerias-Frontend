import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import PaginaSolicitarCadastroNaoServidor from './index'

vi.mock(
  '@/components/naoServidor/SolicitacaoCadastroNaoServidor/SolicitacaoCadastroNaoServidorForm',
  () => ({
    SolicitacaoCadastroNaoServidorForm: () => (
      <form aria-label="solicitação de cadastro" />
    ),
  }),
)

describe('PaginaSolicitarCadastroNaoServidor', () => {
  it('renderiza o banner e o formulário público sem a saudação de boas-vindas', () => {
    const { container } = render(<PaginaSolicitarCadastroNaoServidor />)

    expect(container.querySelector('main')).toHaveClass(
      'md:flex-row',
      'overflow-y-auto',
    )
    expect(screen.getByAltText('Banner do login')).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: /sistema de gestão/i }),
    ).toBeInTheDocument()
    expect(screen.queryByText('Bem-vindo(a) ao')).not.toBeInTheDocument()
    expect(
      screen.getByRole('form', { name: 'solicitação de cadastro' }),
    ).toBeInTheDocument()
  })
})
