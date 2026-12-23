import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { ModalAlterarStatusServidor } from './ModalAlterarStatusServidor'

describe('ModalAlterarStatusServidor', () => {
  it('confirma a ativação quando nenhuma ação foi selecionada', async () => {
    const usuario = userEvent.setup()
    const onOpenChange = vi.fn()
    const onConfirm = vi.fn()
    render(
      <ModalAlterarStatusServidor
        aberto
        acao={null}
        atualizando={false}
        onOpenChange={onOpenChange}
        onConfirm={onConfirm}
      />,
    )

    const dialogo = screen.getByRole('dialog')
    expect(
      within(dialogo).getByRole('heading', { name: 'Ativar servidor' }),
    ).toBeInTheDocument()
    expect(
      within(dialogo).getByText(
        'Você tem certeza que deseja ativar este servidor?',
      ),
    ).toBeInTheDocument()

    await usuario.click(
      within(dialogo).getByRole('button', { name: 'Ativar Servidor' }),
    )

    expect(onConfirm).toHaveBeenCalledOnce()
  })

  it('cancela a inativação e informa a ação ao modal', async () => {
    const usuario = userEvent.setup()
    const onOpenChange = vi.fn()
    const onConfirm = vi.fn()
    render(
      <ModalAlterarStatusServidor
        aberto
        acao="inativar"
        atualizando={false}
        onOpenChange={onOpenChange}
        onConfirm={onConfirm}
      />,
    )

    const dialogo = screen.getByRole('dialog')
    expect(
      within(dialogo).getByRole('heading', { name: 'Inativar servidor' }),
    ).toBeInTheDocument()
    expect(
      within(dialogo).getByText(
        'Você tem certeza que deseja inativar este servidor?',
      ),
    ).toBeInTheDocument()
    expect(
      within(dialogo).getByRole('button', { name: 'Inativar Servidor' }),
    ).toHaveAttribute('data-variant', 'destructive')

    await usuario.click(within(dialogo).getByRole('button', { name: 'Cancelar' }))

    expect(onOpenChange).toHaveBeenCalledWith(false)
    expect(onConfirm).not.toHaveBeenCalled()
  })

  it('desabilita a confirmação e exibe o estado de atualização', async () => {
    const usuario = userEvent.setup()
    const onOpenChange = vi.fn()
    const onConfirm = vi.fn()
    render(
      <ModalAlterarStatusServidor
        aberto
        acao="inativar"
        atualizando
        onOpenChange={onOpenChange}
        onConfirm={onConfirm}
      />,
    )

    const dialogo = screen.getByRole('dialog')
    const botaoAtualizar = within(dialogo).getByRole('button', {
      name: 'Atualizando...',
    })
    expect(botaoAtualizar).toBeDisabled()

    await usuario.click(botaoAtualizar)

    expect(onConfirm).not.toHaveBeenCalled()
  })
})
