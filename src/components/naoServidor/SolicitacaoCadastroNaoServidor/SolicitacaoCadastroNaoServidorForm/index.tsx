import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'

import { zodResolver } from '@hookform/resolvers/zod'
import { CircleX } from 'lucide-react'
import { Controller, useForm, useWatch } from 'react-hook-form'

import {
  CampoFiltroCombobox,
  type OpcaoFiltroCombobox,
} from '@/components/CampoFiltroCombobox'
import { AlertaErroApi } from '@/components/AlertaErroApi'

import { useGetDres } from '@/hooks/useGetDres'
import { usePostSolicitarCadastroNaoServidor } from '@/hooks/usePostSolicitarCadastroNaoServidor'
import { useGetUnidadesDaDre } from '@/hooks/useGetUnidadesDaDre'

import { Button } from '@/components/ui/button'
import { Field, FieldError, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { aplicarMascaraCpf, extrairDigitos } from '@/utils/mascarasEntrada'
import type { SolicitacaoCadastroNaoServidor } from '@/services/solicitacaoCadastroNaoServidor/types'
import formSchema, {
  PERFIS_ACESSO_SOLICITACAO,
  type FormValues,
} from './schema'

import { MensagemSucessoSolicitacao } from '../MensagemSucessoSolicitacao'
import { TooltipUnidadeLotacao } from './TooltipUnidadeLotacao'
import { TooltipPerfilAcesso } from './TooltipPerfilAcesso'
import { MensagemAnalise } from './MensagemAnalise'

const VALORES_INICIAIS: FormValues = {
  nomeCompleto: '',
  cpf: '',
  email: '',
  dre: '',
  unidadeLotacao: '',
  perfilAcesso: '',
}

function criarPayloadSolicitacao(
  dados: FormValues,
): SolicitacaoCadastroNaoServidor {
  return {
    nome_completo: dados.nomeCompleto,
    cpf: extrairDigitos(dados.cpf),
    email: dados.email,
    dre_codigo: dados.dre,
    unidade_codigo: dados.unidadeLotacao,
    perfil_requerido: dados.perfilAcesso,
  }
}

export function SolicitacaoCadastroNaoServidorForm() {
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: VALORES_INICIAIS,
  })

  const {
    data: dresData,
    isPending: carregandoDres,
    isError: erroDres,
  } = useGetDres()

  const opcoesDres: OpcaoFiltroCombobox[] =
    dresData?.map((dre) => ({
      value: dre.codigo_dre,
      label: dre.nome_dre,
    })) ?? []

  const navigate = useNavigate()
  const solicitacaoMutation = usePostSolicitarCadastroNaoServidor()

  const dreSelecionada = useWatch({ control: form.control, name: 'dre' })
  const {
    data: unidadesData,
    isPending: carregandoUnidades,
    isError: erroUnidades,
  } = useGetUnidadesDaDre(dreSelecionada)

  const opcoesUnidades = useMemo<OpcaoFiltroCombobox[]>(
    () =>
      unidadesData?.map((unidade) => ({
        value: unidade.codigo_eol,
        label: `${unidade.sigla_tipo_escola} ${unidade.nome_escola}`,
      })) ?? [],
    [unidadesData],
  )

  let placeholderDres = 'Selecione a DRE'
  if (carregandoDres) {
    placeholderDres = 'Carregando DREs...'
  } else if (erroDres) {
    placeholderDres = 'Erro ao carregar DREs'
  }

  let placeholderUnidades = 'Selecione uma DRE primeiro'
  if (dreSelecionada && carregandoUnidades) {
    placeholderUnidades = 'Carregando unidades...'
  } else if (dreSelecionada && erroUnidades) {
    placeholderUnidades = 'Erro ao carregar unidades'
  } else if (dreSelecionada && opcoesUnidades.length === 0) {
    placeholderUnidades = 'Nenhuma unidade encontrada'
  } else if (dreSelecionada) {
    placeholderUnidades = 'Selecione a unidade'
  }

  function onSubmit(dados: FormValues) {
    solicitacaoMutation.mutate(criarPayloadSolicitacao(dados))
  }

  if (solicitacaoMutation.isSuccess) {
    return (
      <MensagemSucessoSolicitacao titulo={solicitacaoMutation.data.detail} />
    )
  }

  return (
    <form className="w-full max-w-xl" onSubmit={form.handleSubmit(onSubmit)}>
      <h1 className="mb-1 text-xl font-semibold">Solicite seu cadastro</h1>

      <p
        className={`mb-4 text-sm ${form.formState.isSubmitted && !form.formState.isValid ? 'text-destructive' : ''}`}
      >
        Todos os campos são obrigatórios.
      </p>

      <div className="flex flex-col gap-4 font-normal">
        <Controller
          control={form.control}
          name="nomeCompleto"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel className="font-normal gap-1" htmlFor="nomeCompleto">
                Nome completo
              </FieldLabel>
              <Input
                {...field}
                id="nomeCompleto"
                placeholder="Exemplo: Ana Silva de Oliveira"
                autoComplete="name"
                aria-invalid={fieldState.invalid}
                className="h-10 rounded-sm border-input-border-muted"
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        <Controller
          control={form.control}
          name="cpf"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel className="font-normal gap-1" htmlFor="cpf">
                CPF
              </FieldLabel>
              <Input
                {...field}
                id="cpf"
                inputMode="numeric"
                autoComplete="off"
                placeholder="000.000.000-00"
                maxLength={14}
                aria-invalid={fieldState.invalid}
                className="h-10 rounded-sm border-input-border-muted"
                onChange={(evento) =>
                  field.onChange(aplicarMascaraCpf(evento.target.value))
                }
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        <Controller
          control={form.control}
          name="email"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel className="font-normal gap-1" htmlFor="email">
                E-mail
              </FieldLabel>
              <Input
                {...field}
                id="email"
                type="email"
                placeholder="nome@email.com"
                autoComplete="email"
                aria-invalid={fieldState.invalid}
                className="h-10 rounded-sm border-input-border-muted"
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        <Controller
          control={form.control}
          name="dre"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel className="font-normal gap-1" htmlFor="dre">
                DRE
              </FieldLabel>
              <Select
                value={field.value}
                onValueChange={(valor) => {
                  field.onChange(valor)
                  form.setValue('unidadeLotacao', '', {
                    shouldDirty: true,
                    shouldValidate: form.formState.isSubmitted,
                  })
                }}
                disabled={carregandoDres || erroDres || opcoesDres.length === 0}
              >
                <SelectTrigger
                  id="dre"
                  aria-invalid={fieldState.invalid}
                  className="h-10 w-full min-w-0 rounded-sm border-input-border-muted data-[size=default]:h-10"
                >
                  <SelectValue placeholder={placeholderDres} />
                </SelectTrigger>
                <SelectContent>
                  {opcoesDres.map((opcao) => (
                    <SelectItem key={opcao.value} value={opcao.value}>
                      {opcao.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        <Controller
          control={form.control}
          name="unidadeLotacao"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <CampoFiltroCombobox
                id="unidadeLotacao"
                rotulo="Unidade de lotação/exercício"
                labelClassName="font-normal gap-1"
                labelAccessory={<TooltipUnidadeLotacao />}
                placeholder={placeholderUnidades}
                valor={field.value}
                opcoes={opcoesUnidades}
                disabled={
                  !dreSelecionada ||
                  carregandoUnidades ||
                  erroUnidades ||
                  opcoesUnidades.length === 0
                }
                ariaInvalid={fieldState.invalid}
                mensagemVazia="Nenhuma unidade corresponde à busca."
                onBlur={() => field.onBlur()}
                onValorChange={field.onChange}
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        <Controller
          control={form.control}
          name="perfilAcesso"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <div className="flex w-fit items-center gap-1">
                <FieldLabel
                  className="font-normal gap-1"
                  htmlFor="perfilAcesso"
                >
                  Perfil de acesso
                </FieldLabel>
                <TooltipPerfilAcesso />
              </div>
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger
                  id="perfilAcesso"
                  aria-invalid={fieldState.invalid}
                  className="h-10 w-full min-w-0 rounded-sm border-input-border-muted data-[size=default]:h-10"
                >
                  <SelectValue placeholder="Informe o perfil de acesso que necessita" />
                </SelectTrigger>
                <SelectContent>
                  {PERFIS_ACESSO_SOLICITACAO.map((perfil) => (
                    <SelectItem key={perfil.value} value={perfil.value}>
                      {perfil.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        <MensagemAnalise />

        {solicitacaoMutation.isError && (
          <div className="mt-4">
            <AlertaErroApi
              erro={solicitacaoMutation.error}
              icone={
                <CircleX
                  className="size-4 shrink-0 fill-[#c90000] stroke-white [&>circle]:stroke-[#c90000]"
                  aria-hidden="true"
                />
              }
              separarTituloDescricao
              className="gap-y-2 rounded-sm border-2 border-[#ff9e9e] bg-[#ffe2e2] px-4 py-4 sm:px-6 sm:py-5"
            />
          </div>
        )}

        <div className="mt-2 flex justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => void navigate('/')}
          >
            Cancelar
          </Button>
          <Button type="submit" disabled={solicitacaoMutation.isPending}>
            {solicitacaoMutation.isPending
              ? 'Enviando...'
              : 'Solicitar cadastro'}
          </Button>
        </div>
      </div>
    </form>
  )
}
