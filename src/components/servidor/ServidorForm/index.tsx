import { zodResolver } from '@hookform/resolvers/zod'
import type { AxiosError } from 'axios'
import {
  useEffect,
  useRef,
  useState,
  type ReactNode,
  type SubmitEvent,
} from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { useNavigate } from 'react-router-dom'
import type { FormValues } from './schema'
import formSchema from './schema'

import { AlertaErroApi } from '@/components/AlertaErroApi'
import { Modal } from '@/components/Modal'
import { Button } from '@/components/ui/button'
import { FieldGroup } from '@/components/ui/field'
import { FormField } from '@/components/ui/form-field'
import { FormFieldEol } from '@/components/ui/form-field-eol'
import { IndicadorCarregamento } from '@/components/IndicadorCarregamento'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { useGetServidor } from '@/hooks/useGetServidor'
import { useGetServidorPorRf } from '@/hooks/useGetServidorPorRf'
import { useGetTiposPerfil } from '@/hooks/useGetTiposPerfil'
import { usePostAlterarStatusServidor } from '@/hooks/usePostAlterarStatusServidor'
import { usePostServidor } from '@/hooks/usePostServidor'
import { usePutServidor } from '@/hooks/usePutServidor'
import { useToast } from '@/hooks/useToast'
import {
  definirPerfilUsuario,
  obterDadosUsuarioAutenticado,
  obterPerfilUsuario,
  PERMISSOES,
} from '@/services/autenticacao'
import { extrairDigitos } from '@/utils/mascarasEntrada'
import { DialogDescription } from '@/components/ui/dialog'

const ROTA_SERVIDORES = '/servidores'
const TOAST_ERRO_CADASTRO_ID = 'erro-cadastro-servidor'
const TOAST_CONSULTA_ID = 'consulta-servidor'
const TOAST_SUCESSO_ID = 'servidor-cadastrado'

type AcaoStatusServidor = 'ativar' | 'inativar'

const VALORES_INICIAIS: FormValues = {
  rf: '',
  nomeCompleto: '',
  unidadeLotacao: '',
  cargo: '',
  email: '',
  cpf: '',
  tipoPerfil: '',
}

type ErroApi = AxiosError<{ detalhe?: string }>

function detalheDoErro(erro: unknown): string {
  if (typeof erro !== 'object' || erro === null || !('response' in erro)) {
    return ''
  }

  return (erro as ErroApi).response?.data.detalhe ?? ''
}

function mascararCpfLeitura(cpf: string): string {
  const digitos = extrairDigitos(cpf)
  if (digitos.length < 5) return cpf

  return `${digitos.slice(0, 3)}.***.***-${digitos.slice(-2)}`
}

function rotuloObrigatorio(texto: string): ReactNode {
  return (
    <>
      <span className="text-destructive">*</span> {texto}
    </>
  )
}

export function ServidorForm({
  servidorId,
}: Readonly<{ servidorId?: string }>) {
  const navigate = useNavigate()
  const { dismissToast, showToast } = useToast()
  const cadastrarNovo = useRef(false)
  const [uuidAplicado, setUuidAplicado] = useState<string>()
  const [servidorAtivo, setServidorAtivo] = useState(true)
  const [acaoStatusSelecionada, setAcaoStatusSelecionada] =
    useState<AcaoStatusServidor | null>(null)
  const [modalStatusAberto, setModalStatusAberto] = useState(false)

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: VALORES_INICIAIS,
  })

  const consulta = useGetServidorPorRf()
  const cadastroMutation = usePostServidor()
  const atualizacaoMutation = usePutServidor(servidorId)
  const servidorQuery = useGetServidor(servidorId)
  const perfisQuery = useGetTiposPerfil()
  const servidor = servidorQuery.data
  const alterarStatusMutation = usePostAlterarStatusServidor(
    servidor?.uuid ?? servidorId,
  )
  const rfSincronizado = useRef<string | null>(null)
  const cpf = useWatch({ control: form.control, name: 'cpf' })
  const valoresFormulario = useWatch({ control: form.control })
  const editando = Boolean(servidorId)
  const gravacaoMutation = editando ? atualizacaoMutation : cadastroMutation
  const salvando = gravacaoMutation.isPending
  const rotuloSalvar = editando ? 'Salvar Servidor' : 'Salvar'

  const aguardandoServidor =
    servidorQuery.isFetching && !servidorQuery.isFetchedAfterMount

  useEffect(() => {
    if (!servidor || aguardandoServidor || perfisQuery.isPending) return

    setServidorAtivo(servidor.is_active)
    if (uuidAplicado === servidor.uuid) return

    form.reset({
      rf: servidor.rf ?? '',
      nomeCompleto: servidor.nome_completo,
      unidadeLotacao: servidor.unidade_lotacao,
      cargo: servidor.cargo?.descricao_cargo ?? '',
      email: servidor.email,
      cpf: servidor.cpf,
      tipoPerfil: servidor.perfis[0]?.codigo ?? '',
    })
    setServidorAtivo(servidor.is_active)
    setUuidAplicado(servidor.uuid)
  }, [servidor, aguardandoServidor, perfisQuery.isPending, uuidAplicado, form])

  useEffect(() => {
    dismissToast(TOAST_ERRO_CADASTRO_ID)
    if (gravacaoMutation.isError) {
      gravacaoMutation.reset()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- roda a cada alteração de qualquer campo, para limpar o erro de mutation anterior
  }, [valoresFormulario])

  useEffect(() => {
    if (!gravacaoMutation.error) return

    showToast({
      id: TOAST_ERRO_CADASTRO_ID,
      variant: 'destructive',
      title: 'Erro ao salvar Servidor',
      description: detalheDoErro(gravacaoMutation.error),
    })
  }, [gravacaoMutation.error, showToast])

  function voltarParaListagem() {
    void navigate(ROTA_SERVIDORES)
  }

  function confirmarAlteracaoStatus() {
    if (!acaoStatusSelecionada) return

    alterarStatusMutation.mutate(undefined, {
      onSuccess: async () => {
        const resultado = await servidorQuery.refetch()
        if (resultado.isSuccess) {
          setServidorAtivo(resultado.data.is_active)
        }
        setModalStatusAberto(false)
      },
    })
  }

  function limparDadosConsultados() {
    form.reset({
      ...VALORES_INICIAIS,
      rf: form.getValues('rf'),
      tipoPerfil: form.getValues('tipoPerfil'),
    })
    rfSincronizado.current = null
  }

  function limparFormulario() {
    form.reset(VALORES_INICIAIS)
    rfSincronizado.current = null
    consulta.reset()
  }

  function consultarServidor() {
    const rf = form.getValues('rf').trim()

    void form.trigger('rf').then((valido) => {
      if (!valido) return

      dismissToast(TOAST_CONSULTA_ID)
      consulta.mutate(rf, {
        onSuccess: (servidor) => {
          form.reset({
            ...form.getValues(),
            rf: servidor.rf,
            nomeCompleto: servidor.nome_completo,
            unidadeLotacao: servidor.unidade_lotacao,
            cargo: servidor.cargo ? servidor.cargo.descricao_cargo : '',
            email: servidor.email,
            cpf: servidor.cpf,
          })
          rfSincronizado.current = servidor.rf
        },
        onError: (erro) => {
          limparDadosConsultados()
          showToast({
            id: TOAST_CONSULTA_ID,
            variant: 'destructive',
            description: detalheDoErro(erro),
          })
        },
      })
    })
  }

  function handleRfChange(valor: string) {
    const rfAlteradoAposConsulta =
      rfSincronizado.current !== null && valor.trim() !== rfSincronizado.current

    if (rfAlteradoAposConsulta) {
      limparDadosConsultados()
    } else if (consulta.isError) {
      consulta.reset()
    } else {
      return
    }

    dismissToast(TOAST_CONSULTA_ID)
  }

  function onSubmit(data: FormValues) {
    if (editando) {
      atualizacaoMutation.mutate(data.tipoPerfil, {
        onSuccess: async () => {
          showToast({
            id: 'servidor-atualizado',
            variant: 'success',
            description: 'Servidor atualizado com sucesso!',
          })
          if (servidor?.rf && servidor.rf === obterPerfilUsuario()?.rf) {
            const perfil = await obterDadosUsuarioAutenticado()
            if (perfil) definirPerfilUsuario(perfil)
            if (!perfil?.permissoes.includes(PERMISSOES.visualizarUsuarios)) {
              void navigate('/inicio')
              return
            }
          }
          voltarParaListagem()
        },
      })
      return
    }

    const manterNaTela = cadastrarNovo.current

    cadastroMutation.mutate(
      { rf: data.rf, tipoPerfil: data.tipoPerfil },
      {
        onSuccess: () => {
          showToast({
            id: TOAST_SUCESSO_ID,
            variant: 'success',
            description: 'Servidor cadastrado com sucesso!',
          })

          if (manterNaTela) {
            limparFormulario()
            return
          }

          voltarParaListagem()
        },
      },
    )
  }

  function handleFormSubmit(event: SubmitEvent<HTMLFormElement>) {
    cadastrarNovo.current = false
    if (editando) {
      event.preventDefault()
      void form.trigger('tipoPerfil').then((valido) => {
        if (valido) onSubmit(form.getValues())
      })
      return
    }

    void form.handleSubmit(onSubmit)(event)
  }

  function salvarECadastrarNovo() {
    cadastrarNovo.current = true
    void form.handleSubmit(onSubmit)()
  }

  const opcoesPerfil = (perfisQuery.data ?? []).map((perfil) => ({
    value: perfil.codigo,
    label: perfil.nome,
  }))

  if (editando && (servidorQuery.isError || perfisQuery.isError)) {
    return <AlertaErroApi erro={servidorQuery.error ?? perfisQuery.error} />
  }

  if (editando && uuidAplicado !== servidorId) {
    return <IndicadorCarregamento mensagem="Carregando servidor..." />
  }

  return (
    <form
      noValidate
      aria-label={
        editando
          ? 'Formulário de edição de servidor'
          : 'Formulário de cadastro de servidor'
      }
      onSubmit={handleFormSubmit}
      className="rounded-sm bg-background p-8 shadow-card max-md:p-4"
    >
      <FieldGroup>
        <div className="grid gap-x-4 gap-y-5.5 lg:grid-cols-2">
          <FormFieldEol
            control={form.control}
            name="rf"
            label={rotuloObrigatorio('Buscar por Registro Funcional (RF)')}
            placeholder="Digite o Registro Funcional"
            onSearch={consultarServidor}
            onChange={handleRfChange}
            isLoading={consulta.isPending}
            readOnly={editando}
            maxLength={7}
            rotuloBusca="Registro Funcional (RF)"
          />
          <FormField
            control={form.control}
            name="unidadeLotacao"
            label={rotuloObrigatorio('Unidade lotação/exercício')}
            readOnly
          />
          <FormField
            control={form.control}
            name="nomeCompleto"
            label={rotuloObrigatorio('Nome do(a) servidor(a)')}
            readOnly
          />
          <FormField
            control={form.control}
            name="cargo"
            label={rotuloObrigatorio('Cargo')}
            readOnly
          />
          <FormField
            control={form.control}
            name="email"
            label={rotuloObrigatorio('E-mail')}
            readOnly
          />
          <FormField
            control={form.control}
            name="cpf"
            label={rotuloObrigatorio('CPF')}
            readOnly
            valorExibicao={cpf ? mascararCpfLeitura(cpf) : undefined}
          />
        </div>

        <div className="grid gap-x-4 gap-y-5.5 lg:grid-cols-2">
          <FormField
            control={form.control}
            name="tipoPerfil"
            label={rotuloObrigatorio('Tipo de perfil')}
            type="select"
            options={opcoesPerfil}
            placeholder="Selecione o tipo de perfil"
          />

          {editando && (
            <div className="flex flex-col gap-2 self-center">
              <Label htmlFor="servidor-ativo">Status do servidor</Label>
              <div className="flex items-center gap-3">
                <Switch
                  name="is_active"
                  id="servidor-ativo"
                  size="default"
                  checked={servidorAtivo}
                  onCheckedChange={(ativo) => {
                    setAcaoStatusSelecionada(ativo ? 'ativar' : 'inativar')
                    setModalStatusAberto(true)
                  }}
                />
                <span>{servidorAtivo ? 'Ativo' : 'Inativo'}</span>
              </div>
            </div>
          )}
        </div>

        <div className="grid gap-x-4 gap-y-5.5 lg:grid-cols-2"></div>

        <div className="flex flex-wrap items-center justify-end gap-2 max-md:flex-col-reverse max-md:[&>button]:w-full">
          <Button
            type="button"
            variant="outline"
            className="h-9.5 rounded-sm border-brand-dark px-4 font-bold text-brand-dark hover:bg-accent hover:text-brand-dark"
            onClick={voltarParaListagem}
          >
            Cancelar
          </Button>
          {!editando && (
            <Button
              type="button"
              variant="outline"
              className="h-9.5 rounded-sm border-brand-dark px-4 font-bold text-brand-dark hover:bg-accent hover:text-brand-dark"
              onClick={salvarECadastrarNovo}
              disabled={salvando}
            >
              Salvar e Cadastrar Novo
            </Button>
          )}
          <Button
            type="submit"
            className="h-9.5 rounded-sm bg-brand-dark px-4 font-bold text-background hover:bg-brand-dark-hover disabled:bg-button-primary-disabled-bg disabled:opacity-100"
            disabled={salvando}
          >
            {salvando ? 'Salvando...' : rotuloSalvar}
          </Button>
        </div>
        {editando && (
          <Modal
            aberto={modalStatusAberto}
            titulo={
              acaoStatusSelecionada === 'inativar'
                ? 'Inativar servidor'
                : 'Ativar servidor'
            }
            tituloClassName="text-xl font-bold leading-tight font-sans"
            className="max-h-6xl overflow-y-auto sm:max-w-xl"
            exibirBotaoFechar
            onOpenChange={setModalStatusAberto}
            fecharAoClicarFora={false}
            acoes={
              <>
                <Button
                  type="button"
                  variant="outline"
                  className="h-9.5 min-w-28 rounded-sm px-4 py-0"
                  onClick={() => setModalStatusAberto(false)}
                >
                  Cancelar
                </Button>
                <Button
                  type="button"
                  className={`h-9.5 min-w-28 rounded-sm px-4 py-0 ${
                    acaoStatusSelecionada === 'inativar'
                      ? 'bg-destructive text-white hover:bg-destructive/90'
                      : ''
                  }`}
                  variant={
                    acaoStatusSelecionada === 'inativar'
                      ? 'destructive'
                      : 'default'
                  }
                  onClick={confirmarAlteracaoStatus}
                  disabled={alterarStatusMutation.isPending}
                >
                  {alterarStatusMutation.isPending
                    ? 'Atualizando...'
                    : acaoStatusSelecionada === 'inativar'
                      ? 'Inativar Servidor'
                      : 'Ativar Servidor'}
                </Button>
              </>
            }
          >
            <DialogDescription className="py-6 px-2 space-y-4 text-base text-foreground text-sm">
              {acaoStatusSelecionada === 'inativar'
                ? 'Você tem certeza que deseja inativar este servidor?'
                : 'Você tem certeza que deseja ativar este servidor?'}
            </DialogDescription>
          </Modal>
        )}
      </FieldGroup>
    </form>
  )
}
