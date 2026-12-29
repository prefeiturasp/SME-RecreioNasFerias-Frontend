import { useState } from 'react'
import { AlertaErroApi } from '@/components/AlertaErroApi'
import { Modal } from '@/components/Modal'
import { DadosSolicitacao } from '@/components/naoServidor/GestaoNaoServidor/SolicitacaoCadastroNaoServidorCard'
import { PERFIS_ACESSO_SOLICITACAO } from '@/components/naoServidor/SolicitacaoCadastroNaoServidor/SolicitacaoCadastroNaoServidorForm/schema'
import { TooltipPerfilAcesso } from '@/components/naoServidor/SolicitacaoCadastroNaoServidor/SolicitacaoCadastroNaoServidorForm/TooltipPerfilAcesso'
import { Button } from '@/components/ui/button'
import { DialogDescription } from '@/components/ui/dialog'
import { FormFieldLeitura } from '@/components/ui/form-field-leitura'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { usePatchPerfilSolicitacao } from '@/hooks/usePatchPerfilSolicitacao'
import { usePermissoesUsuario } from '@/hooks/usePermissoesUsuario'
import { useToast } from '@/hooks/useToast'
import { extrairMensagemDeErro } from '@/services/api/extrairMensagemDeErro'
import { PERMISSOES } from '@/services/autenticacao'
import type { SolicitacaoCadastroNaoServidorPendente } from '@/services/gestaoNaoServidor/types'

export function ModalSolicitacaoCadastroNaoServidor({
  solicitacao,
  onFechar,
}: Readonly<{
  solicitacao: SolicitacaoCadastroNaoServidorPendente
  onFechar: () => void
}>) {
  const { possuiPermissao } = usePermissoesUsuario()
  const podeEditar = possuiPermissao(PERMISSOES.editarSolicitacoesCadastro)
  const [perfil, setPerfil] = useState(solicitacao.perfil_requerido)
  const atualizar = usePatchPerfilSolicitacao(solicitacao.uuid)
  const { showToast } = useToast()

  function salvar() {
    atualizar.mutate(perfil, {
      onSuccess: () => {
        onFechar()
        showToast({
          id: 'perfil-solicitacao-salvo',
          variant: 'success',
          description: 'Perfil salvo com sucesso!',
        })
      },
    })
  }

  return (
    <Modal
      aberto
      titulo={
        podeEditar
          ? 'Editar solicitação de acesso'
          : 'Consultar solicitação de acesso'
      }
      exibirBotaoFechar
      className="rounded-sm sm:max-w-[600px]"
      tituloClassName="border-b border-border pb-4 font-sans text-xl font-bold leading-tight"
      acoesClassName="bg-background"
      onOpenChange={(aberto) => {
        if (!aberto && !atualizar.isPending) onFechar()
      }}
      acoes={
        <>
          <Button
            type="button"
            variant={podeEditar ? 'ghost' : 'outline'}
            className={
              podeEditar ? 'font-bold text-primary sm:mr-auto' : undefined
            }
            disabled={atualizar.isPending}
            onClick={onFechar}
          >
            {podeEditar ? 'Cancelar' : 'Fechar'}
          </Button>
          {podeEditar && (
            <>
              <Button
                type="button"
                variant="outline"
                className="min-w-24 font-bold"
                disabled={
                  atualizar.isPending || perfil === solicitacao.perfil_requerido
                }
                onClick={salvar}
              >
                Salvar
              </Button>
              <Button
                type="button"
                disabled
                className="min-w-24 bg-verde-escuro font-bold text-white"
              >
                Aprovar
              </Button>
            </>
          )}
        </>
      }
    >
      <DialogDescription className="sr-only">
        Dados da solicitação de acesso à Rede Parceira.
      </DialogDescription>
      <DadosSolicitacao solicitacao={solicitacao}>
        {podeEditar ? (
          <div className="space-y-1.5">
            <div className="flex items-center gap-1">
              <Label htmlFor="perfil-solicitado">Perfil</Label>
              <TooltipPerfilAcesso />
            </div>
            <Select
              value={perfil}
              onValueChange={setPerfil}
              disabled={atualizar.isPending}
            >
              <SelectTrigger
                id="perfil-solicitado"
                className="h-10! w-full rounded-sm text-base"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {PERFIS_ACESSO_SOLICITACAO.map((opcao) => (
                  <SelectItem key={opcao.value} value={opcao.value}>
                    {opcao.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {atualizar.isError && (
              <AlertaErroApi
                descricao={
                  extrairMensagemDeErro(atualizar.error) ||
                  'Não foi possível salvar o perfil. Tente novamente.'
                }
              />
            )}
          </div>
        ) : (
          <div className="flex items-start gap-1">
            <FormFieldLeitura
              id="perfil-solicitado"
              label="Perfil"
              value={solicitacao.perfil_requerido_label}
            />
            <TooltipPerfilAcesso />
          </div>
        )}
      </DadosSolicitacao>
    </Modal>
  )
}
