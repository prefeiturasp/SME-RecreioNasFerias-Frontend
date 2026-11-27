import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import PaginaCadastrarServidor from './index'

vi.mock('@/assets/icone-seta-voltar.png', () => ({
  default: 'icone-seta-voltar-stub.png',
}))

vi.mock('@/components/MenuLateral', () => ({
  MenuLateral: () => <aside aria-label="menu lateral">Menu lateral</aside>,
}))

vi.mock('@/components/Cabecalho', () => ({
  Cabecalho: () => <header>Header principal</header>,
}))

vi.mock('@/components/MapaVisual', () => ({
  MapaVisual: () => <nav aria-label="Mapa do site">Mapa visual</nav>,
}))

vi.mock('@/components/servidor/ServidorForm', () => ({
  ServidorForm: () => <form aria-label="formulário de cadastro de servidor" />,
}))

const { navegarMock } = vi.hoisted(() => ({
  navegarMock: vi.fn(),
}))

vi.mock('react-router-dom', async (importOriginal) => {
  const actual = await importOriginal<typeof import('react-router-dom')>()

  return {
    ...actual,
    useNavigate: () => navegarMock,
  }
})

describe('PaginaCadastrarServidor', () => {
  beforeEach(() => {
    navegarMock.mockReset()
  })

  it('renderiza MenuLateral, Cabecalho, mapa visual, título e formulário', () => {
    render(
      <MemoryRouter>
        <PaginaCadastrarServidor />
      </MemoryRouter>,
    )

    expect(screen.getByRole('main')).toBeInTheDocument()
    expect(screen.getByLabelText(/menu lateral/i)).toBeInTheDocument()
    expect(screen.getByText(/header principal/i)).toBeInTheDocument()
    expect(
      screen.getByRole('navigation', { name: /mapa do site/i }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: /cadastrar servidor/i }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('button', {
        name: /voltar para cadastro de servidores/i,
      }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('form', {
        name: 'formulário de cadastro de servidor',
      }),
    ).toBeInTheDocument()
  })

  it('volta para a listagem de servidores', async () => {
    const usuario = userEvent.setup()

    render(
      <MemoryRouter>
        <PaginaCadastrarServidor />
      </MemoryRouter>,
    )

    await usuario.click(
      screen.getByRole('button', {
        name: /voltar para cadastro de servidores/i,
      }),
    )

    expect(navegarMock).toHaveBeenCalledWith('/servidores')
  })
})
