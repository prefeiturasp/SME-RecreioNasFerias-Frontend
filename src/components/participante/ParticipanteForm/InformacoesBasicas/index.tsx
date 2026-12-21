import { useMemo } from 'react'
import type { Control, UseFormSetValue, UseFormTrigger } from 'react-hook-form'
import { useWatch } from 'react-hook-form'
import type { FormValues } from '../schema'
import { Card, CardContent } from '@/components/ui/card'
import { FormField } from '@/components/ui/form-field'
import { FormFieldEol } from '@/components/ui/form-field-eol'
import type { Dre } from '@/services/dre/types'
import type { OpcaoChoice, PoloElegivel } from '@/services/inscricao/types'
import { TIPO_ESTUDANTE_EXTERNO, TIPO_ESTUDANTE_REDE } from '../constantes'
import { InformacoesBasicasEstudanteRede } from './InformacoesBasicasEstudanteRede'
import {
  CPFParticipanteEstudanteExterno,
  CPFResponsavelEstudanteExterno,
  DataNascimentoEstudanteExterno,
  ParticipanteMigranteSemCPF,
} from './InformacoesBasicasEstudanteExterno'
import { formatarDataBr } from '@/lib/formatarPeriodo'
import { useToast } from '@/hooks/useToast'
import { aplicarMascaraCpf, validarCpf } from '@/utils/mascarasEntrada'

type InformacoesBasicasProps = {
  control: Control<FormValues>
  setValue: UseFormSetValue<FormValues>
  trigger: UseFormTrigger<FormValues>
  grupo: string
  tipoTravado: boolean
  camposLiberados: boolean
  tipoEstudante: string
  dreCodigoEol: string
  dres: Dre[]
  polos: PoloElegivel[]
  tiposEstudante: OpcaoChoice[]
  grupos: OpcaoChoice[]
  erro?: unknown
  consultandoCodigoEol?: boolean
  consultandoCpf?: boolean
  onBuscarCodigoEol?: (codigoEol: string) => void
  aoMudarCodigoEol?: (codigoEol: string) => void
  onBuscarCpf?: (cpf: string) => void
  aoMudarCpf?: (cpf: string) => void
  eolDesabilitado?: boolean
  cpfDesabilitado?: boolean
  aoMudarGrupo?: (valor: string) => void
  aoMudarTipoEstudante?: (valor: string) => void
  aoMudarDre?: (valor: string) => void
  identificacaoBloqueada?: boolean
  cpfParticipanteDaInscricao?: string
}

type CampoTipoEstudanteProps = {
  control: Control<FormValues>
  tipoTravado: boolean
  rotulo: string
  opcoes: OpcaoChoice[]
  onChange?: (valor: string) => void
}

function CampoTipoEstudante({
  control,
  tipoTravado,
  rotulo,
  opcoes,
  onChange,
}: Readonly<CampoTipoEstudanteProps>) {
  const label = (
    <>
      <span className="text-destructive">*</span> Tipo de estudante
    </>
  )

  if (tipoTravado) {
    return (
      <FormField
        control={control}
        name="tipoEstudante"
        label={label}
        readOnly
        valorExibicao={rotulo}
      />
    )
  }

  return (
    <FormField
      control={control}
      name="tipoEstudante"
      label={label}
      type="select"
      options={opcoes}
      placeholder="Selecione o tipo de estudante"
      onChange={onChange}
    />
  )
}

type CamposNascimentoECpfProps = {
  control: Control<FormValues>
  tipoEstudante: string
  dataNascimento: string
}

function CamposNascimentoECpf({
  control,
  tipoEstudante,
  dataNascimento,
}: Readonly<CamposNascimentoECpfProps>) {
  if (tipoEstudante === TIPO_ESTUDANTE_REDE) {
    return (
      <FormField
        control={control}
        name="dataNascimento"
        label={
          <>
            <span className="text-destructive">*</span> Data de nascimento do(a)
            participante
          </>
        }
        placeholder="DD/MM/AAAA"
        valorExibicao={formatarDataBr(dataNascimento)}
        readOnly
      />
    )
  }

  if (tipoEstudante === TIPO_ESTUDANTE_EXTERNO) {
    return <DataNascimentoEstudanteExterno control={control} />
  }

  return null
}

export function InformacoesBasicas({
  control,
  setValue,
  trigger,
  grupo,
  tipoTravado,
  camposLiberados,
  tipoEstudante,
  dreCodigoEol,
  dres,
  polos,
  tiposEstudante,
  grupos,
  consultandoCodigoEol = false,
  consultandoCpf = false,
  onBuscarCodigoEol,
  aoMudarCodigoEol,
  onBuscarCpf,
  aoMudarCpf,
  aoMudarGrupo,
  aoMudarTipoEstudante,
  aoMudarDre,
  eolDesabilitado = false,
  cpfDesabilitado = false,
  identificacaoBloqueada = false,
  cpfParticipanteDaInscricao,
}: Readonly<InformacoesBasicasProps>) {
  const rotuloTipoEstudante = useMemo(
    () =>
      tiposEstudante.find((opcao) => opcao.value === tipoEstudante)?.label ??
      '',
    [tipoEstudante, tiposEstudante],
  )
  const rotuloGrupo = useMemo(
    () => grupos.find((opcao) => opcao.value === grupo)?.label ?? '',
    [grupo, grupos],
  )
  const [dataNascimento, responsavelLegalRealizaInscricao] = useWatch({
    control,
    name: ['dataNascimento', 'responsavelLegalRealizaInscricao'],
  })
  const exibeResponsavelPelaInscricao = useMemo(
    () => responsavelLegalRealizaInscricao === 'nao',
    [responsavelLegalRealizaInscricao],
  )
  const { dismissToast, showToast } = useToast()
  const estudanteRede = useMemo(
    () => tipoEstudante === TIPO_ESTUDANTE_REDE,
    [tipoEstudante],
  )

  return (
    <div className="grid gap-x-4 gap-y-5.5 lg:grid-cols-2">
      <h3 className="border-b border-gray-300 pb-2 text-base font-semibold lg:col-span-2">
        Identificação do participante
      </h3>
      {identificacaoBloqueada ? (
        <FormField
          control={control}
          name="grupo"
          label={
            <>
              <span className="text-destructive">*</span> Agrupamento
            </>
          }
          readOnly
          valorExibicao={rotuloGrupo}
        />
      ) : (
        <FormField
          control={control}
          name="grupo"
          label={
            <>
              <span className="text-destructive">*</span> Agrupamento
            </>
          }
          type="select"
          options={grupos}
          placeholder="Selecione o Agrupamento"
          onChange={aoMudarGrupo}
        />
      )}
      {grupo ? (
        <CampoTipoEstudante
          control={control}
          tipoTravado={tipoTravado}
          rotulo={rotuloTipoEstudante}
          opcoes={tiposEstudante}
          onChange={aoMudarTipoEstudante}
        />
      ) : null}
      {camposLiberados ? (
        <>
          {estudanteRede ? (
            <InformacoesBasicasEstudanteRede
              control={control}
              eolDesabilitado={eolDesabilitado}
              consultandoCodigoEol={consultandoCodigoEol}
              onBuscarCodigoEol={onBuscarCodigoEol}
              aoMudarCodigoEol={aoMudarCodigoEol}
              cpfDesabilitado={cpfDesabilitado}
              consultandoCpf={consultandoCpf}
              onBuscarCpf={onBuscarCpf}
              aoMudarCpf={aoMudarCpf}
            />
          ) : (
            <>
              <ParticipanteMigranteSemCPF
                control={control}
                setValue={setValue}
                trigger={trigger}
              />

              <CPFParticipanteEstudanteExterno
                control={control}
                setValue={setValue}
                cpfDaInscricao={cpfParticipanteDaInscricao}
                readOnly={identificacaoBloqueada}
              />
            </>
          )}

          <FormField
            control={control}
            name="nomeCompleto"
            label={
              <>
                <span className="text-destructive">*</span> Nome completo do(a)
                participante
              </>
            }
            placeholder="Nome completo do(a) participante"
            readOnly={estudanteRede}
          />
          <CamposNascimentoECpf
            control={control}
            tipoEstudante={tipoEstudante}
            dataNascimento={dataNascimento}
          />
          <h3 className="mt-2 border-b border-gray-300 pb-2 text-base font-semibold lg:col-span-2">
            Dados do(a) responsável legal
          </h3>
          <FormField
            control={control}
            name="nomeResponsavel"
            label={
              <>
                <span className="text-destructive">*</span> Nome completo do(a)
                responsável legal
              </>
            }
            placeholder="Digite o nome completo do(a) responsável legal"
            readOnly={estudanteRede}
          />
          <FormField
            control={control}
            name="nomeSocialResponsavel"
            label="Nome social do(a) responsável legal"
            placeholder="Digite o nome social do(a) responsável legal"
            readOnly={estudanteRede}
          />
          {tipoEstudante === TIPO_ESTUDANTE_EXTERNO ? (
            <CPFResponsavelEstudanteExterno control={control} />
          ) : null}
          <div className="mt-2 flex flex-col gap-2 lg:col-span-2">
            <h3 className="border-b border-gray-300 pb-2 text-base font-semibold">
              Dados do(a) responsável pela inscrição
            </h3>
            <Card className="flex h-12 flex-row items-center rounded-sm border border-[#8EC5FF] bg-[#DBEAFE] px-4 py-2 text-sm text-[#333333] shadow-none ring-0">
              <CardContent className="p-0">
                Caso o responsável pela inscrição não seja a mãe, o pai ou o
                responsável legal, selecione &quot;Não&quot; abaixo para
                habilitar os campos com os dados dessa pessoa.
              </CardContent>
            </Card>
          </div>
          <FormField
            control={control}
            name="responsavelLegalRealizaInscricao"
            label={
              <>
                <span className="text-destructive">*</span> Quem está realizando
                a inscrição é o responsável legal?
              </>
            }
            type="radio"
            options={[
              { value: 'sim', label: 'Sim' },
              { value: 'nao', label: 'Não' },
            ]}
            onChange={(valor) => {
              if (valor !== 'sim') return
              setValue('responsavelPelaInscricaoNome', '', {
                shouldValidate: false,
              })
              setValue('responsavelPelaInscricaoCpf', '', {
                shouldValidate: false,
              })
            }}
          />
          {exibeResponsavelPelaInscricao ? (
            <>
              <FormField
                control={control}
                name="responsavelPelaInscricaoNome"
                label={
                  <>
                    <span className="text-destructive">*</span> Nome do(a)
                    responsável pela inscrição
                  </>
                }
                placeholder="Digite o nome do responsável pela inscrição"
              />
              <FormFieldEol
                control={control}
                name="responsavelPelaInscricaoCpf"
                label={
                  <>
                    <span className="text-destructive">*</span> CPF do(a)
                    responsável pela inscrição
                  </>
                }
                placeholder="Digite o CPF do responsável pela inscrição"
                maxLength={11}
                maxLengthExibicao={14}
                formatarExibicao={aplicarMascaraCpf}
                onChange={(valor) => {
                  if (valor.length === 11 && !validarCpf(valor)) {
                    showToast({
                      id: 'cpf-responsavel-inscricao-invalido',
                      variant: 'destructive',
                      title: 'CPF inválido',
                      description:
                        'Verifique os dígitos verificadores do CPF informado.',
                    })
                  } else {
                    dismissToast('cpf-responsavel-inscricao-invalido')
                  }
                }}
              />
            </>
          ) : null}
          <h3 className="mt-2 border-b border-gray-300 pb-2 text-base font-semibold lg:col-span-2">
            Dados do participante
          </h3>
          <FormField
            control={control}
            name="cep"
            label={
              <>
                <span className="text-destructive">*</span> CEP
              </>
            }
            placeholder="CEP"
            readOnly={tipoEstudante === TIPO_ESTUDANTE_REDE}
          />
          <FormField
            control={control}
            name="logradouro"
            label={
              <>
                <span className="text-destructive">*</span> Logradouro
              </>
            }
            placeholder="Logradouro"
            readOnly={tipoEstudante === TIPO_ESTUDANTE_REDE}
          />
          <FormField
            control={control}
            name="numero"
            label={
              <>
                <span className="text-destructive">*</span> Número
              </>
            }
            placeholder="Número"
            readOnly={tipoEstudante === TIPO_ESTUDANTE_REDE}
          />
          <FormField
            control={control}
            name="complemento"
            label="Complemento"
            placeholder="Complemento"
            readOnly={tipoEstudante === TIPO_ESTUDANTE_REDE}
          />
          <FormField
            control={control}
            name="bairro"
            label={
              <>
                <span className="text-destructive">*</span> Bairro
              </>
            }
            placeholder="Bairro"
            readOnly={tipoEstudante === TIPO_ESTUDANTE_REDE}
          />
          <FormField
            control={control}
            name="cidade"
            label={
              <>
                <span className="text-destructive">*</span> Cidade
              </>
            }
            placeholder="Cidade"
            readOnly={tipoEstudante === TIPO_ESTUDANTE_REDE}
          />
          <FormField
            control={control}
            name="telefone1"
            label={
              <>
                <span className="text-destructive">*</span> Telefone de
                contato/emergência 1
              </>
            }
            type="tel"
            placeholder="(XX) XXXXX-XXXX"
          />
          <FormField
            control={control}
            name="telefone2"
            label="Telefone de contato/emergência 2"
            type="tel"
            placeholder="(XX) XXXXX-XXXX"
          />
          <FormField
            control={control}
            name="email"
            label={
              <>
                <span className="text-destructive">*</span> E-mail
              </>
            }
            type="email"
            placeholder="Informe o e-mail"
          />
          <FormField
            control={control}
            name="dreCodigoEol"
            label={
              <>
                <span className="text-destructive">*</span> DRE
              </>
            }
            type="select"
            options={dres.map((dre) => ({
              value: dre.codigo_dre,
              label: dre.nome_dre,
            }))}
            placeholder="Selecione a DRE"
            onChange={aoMudarDre}
          />
          <FormField
            control={control}
            name="polo"
            label={
              <>
                <span className="text-destructive">*</span> Polo de Inscrição
              </>
            }
            type="select"
            disabled={!dreCodigoEol}
            options={polos.map((polo) => ({
              value: polo.uuid,
              label: polo.nome_polo,
            }))}
            placeholder={
              dreCodigoEol
                ? 'Selecione o Polo'
                : 'É necessário selecionar o DRE primeiro'
            }
          />
        </>
      ) : null}
    </div>
  )
}
