import { zodResolver } from '@hookform/resolvers/zod'
import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type MouseEvent,
} from 'react'
import {
  Controller,
  useForm,
  useWatch,
  type FieldErrors,
} from 'react-hook-form'
import { useNavigate } from 'react-router-dom'
import {
  grupoExigeEstudanteDaRede,
  TIPO_ESTUDANTE_EXTERNO,
  TIPO_ESTUDANTE_REDE,
  MENSAGEM_INSCRICAO_EOL_EXISTENTE,
} from './constantes'
import { InformacoesBasicas } from './InformacoesBasicas'
import { InformacoesPorGrupo } from './InformacoesPorGrupo'
import { ModalSelecaoEstudanteCpf } from './ModalSelecaoEstudanteCpf'
import { SecaoFormulario } from './SecaoFormulario'
import type { FormValues } from './schema'
import formSchema, { aceitouTermoLgpdBase, formSchemaRascunho } from './schema'

import { BlocoTexto } from '@/components/BlocoTexto'
import { IndicadorCarregamento } from '@/components/IndicadorCarregamento'
import { Modal } from '@/components/Modal'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { DialogDescription } from '@/components/ui/dialog'
import { Field, FieldError, FieldGroup } from '@/components/ui/field'
import { Label } from '@/components/ui/label'
import type { ToastMensagem } from '@/contexts/contextoToast'
import { useGetDres } from '@/hooks/useGetDres'
import { useGetInscricao } from '@/hooks/useGetInscricao'
import { useGetParticipanteCpf } from '@/hooks/useGetParticipanteCpf'
import { useGetParticipanteEol } from '@/hooks/useGetParticipanteEol'
import { useGetPolosElegiveis } from '@/hooks/useGetPolosElegiveis'
import { useGetValoresChoices } from '@/hooks/useGetValoresChoices'
import { usePostInscricao } from '@/hooks/usePostInscricao'
import { usePutInscricao } from '@/hooks/usePutInscricao'
import { useToast } from '@/hooks/useToast'
import { extrairMensagemDeErro } from '@/services/api/extrairMensagemDeErro'
import type {
  DadosCadastroInscricao,
  ParticipanteEol,
} from '@/services/inscricao/types'
import { InformacoesSaude } from './InformacoesSaude/index'
import { valoresFormularioDaInscricao } from './valoresFormulario'
import { DeclaracaoConsentimentoLGPD } from './DeclaracaoConsentimentoLGPD'
import { extrairDigitos } from '@/utils/mascarasEntrada'

type ParticipanteFormProps = {
  inscricaoId?: string
}

type AcaoEnvio = 'rascunho' | 'finalizar'

function impedirBlurAntesDoClique(evento: MouseEvent<HTMLButtonElement>) {
  evento.preventDefault()
}

type OrigemBuscaParticipante = 'codigoEol' | 'cpf'

function consultaParticipanteVigente(
  origem: OrigemBuscaParticipante | null,
  codigoEolAindaVale: boolean,
  cpfAindaVale: boolean,
) {
  if (origem === 'codigoEol') return codigoEolAindaVale
  if (origem === 'cpf') return cpfAindaVale
  return false
}

function limparAposFalhaConsultaParticipante(
  origem: OrigemBuscaParticipante | null,
  codigoEol: string,
  cpf: string | undefined,
  limpar: (codigoEol: string, cpf: string) => void,
) {
  if (origem === 'cpf') {
    limpar('', cpf ?? '')
    return
  }
  limpar(codigoEol, '')
}

function cpfUsadoNaConsulta(
  origem: OrigemBuscaParticipante | null,
  cpfConsulta: string | undefined,
  cpfDoFormulario: string,
) {
  if (origem === 'cpf') return cpfConsulta ?? ''
  return cpfDoFormulario
}

function cpfSincronizadoDaConsulta(
  origem: OrigemBuscaParticipante | null,
  cpfConsulta: string | undefined,
) {
  if (origem === 'cpf') return cpfConsulta ?? null
  return null
}

function avisarEstudanteSelecionado(
  origem: OrigemBuscaParticipante | null,
  confirmacaoPendente: { current: boolean },
  showToast: (mensagem: ToastMensagem) => void,
) {
  if (origem !== 'cpf' || !confirmacaoPendente.current) return
  confirmacaoPendente.current = false
  showToast({
    id: 'estudante-selecionado',
    title: 'Estudante selecionado com sucesso',
    description:
      'Os dados do estudante escolhido foram carregados na ficha de inscrição.',
    variant: 'success',
  })
}

const CAMPOS_DO_PARTICIPANTE_VAZIOS: Partial<FormValues> = {
  participanteMigranteSemCPF: false,
  registroNacionalMigratorio: '',
  nomeCompleto: '',
  dataNascimento: '',
  nomeResponsavel: '',
  nomeSocialResponsavel: '',
  cep: '',
  logradouro: '',
  tipoLogradouro: '',
  numero: '',
  complemento: '',
  bairro: '',
  cidade: '',
  telefone1: '',
  telefone2: '',
  email: '',
  cpf_participante: '',
  possuiInscricaoCpfParticipante: false,
  criancaComDeficiencia: '',
  qualDeficiencia: [],
  outraDeficiencia: '',
  criancaComProblemaSaude: '',
  qualProblemaSaude: [],
  outroProblemaSaude: '',
  medicacaoTratamentoContinuo: '',
  qualMedicacaoTratamentoContinuo: '',
  restricaoMedicamentoProntoAtendimento: '',
  qualRestricaoMedicamentoProntoAtendimento: '',
  temConvenioMedico: '',
  qualConvenioMedico: '',
  unidadeEducacional: '',
  unidadeEducacionalCodigoEol: '',
  unidadeEducacionalTipo: '',
  nomeTurma: '',
  ano: '',
  podeIrEmboraSozinho: '',
  responsavelRetirada: '',
  autorizaUsoPiscina: '',
  tipoEscola: '',
}

const CAMPOS_DO_GRUPO: (keyof FormValues)[] = [
  'podeIrEmboraSozinho',
  'responsavelRetirada',
  'autorizaUsoPiscina',
  'tipoEscola',
  'unidadeEducacional',
  'nomeTurma',
  'ano',
]

const CAMPOS_DE_SAUDE: (keyof FormValues)[] = [
  'criancaComDeficiencia',
  'qualDeficiencia',
  'outraDeficiencia',
  'criancaComProblemaSaude',
  'qualProblemaSaude',
  'outroProblemaSaude',
  'medicacaoTratamentoContinuo',
  'qualMedicacaoTratamentoContinuo',
  'restricaoMedicamentoProntoAtendimento',
  'qualRestricaoMedicamentoProntoAtendimento',
  'temConvenioMedico',
  'qualConvenioMedico',
]

export function ParticipanteForm({
  inscricaoId,
}: Readonly<ParticipanteFormProps>) {
  const navigate = useNavigate()
  const { showToast } = useToast()
  const cadastroMutation = usePostInscricao()
  const atualizacaoMutation = usePutInscricao(inscricaoId)
  const inscricaoQuery = useGetInscricao(inscricaoId)
  const [uuidAplicado, setUuidAplicado] = useState<string | null>(null)
  const schemaEnvio = useRef(formSchema)
  const buscaVigente = useRef<'codigoEol' | 'cpf' | null>(null)
  const [codigoEolConsulta, setCodigoEolConsulta] = useState<string>()
  const [cpfConsulta, setCpfConsulta] = useState<string>()
  const consultaParticipante = useGetParticipanteEol(
    codigoEolConsulta,
    inscricaoId,
  )
  const consultaCpf = useGetParticipanteCpf(cpfConsulta)
  const estudantesCpf = useMemo(
    () => consultaCpf.data ?? [],
    [consultaCpf.data],
  )
  const [origemConsulta, setOrigemConsulta] = useState<
    'codigoEol' | 'cpf' | null
  >(null)
  const [codigoEolSincronizado, setCodigoEolSincronizado] = useState<
    string | null
  >(null)
  const [cpfSincronizado, setCpfSincronizado] = useState<string | null>(null)
  const [informacoesPorGrupoAberta, setInformacoesPorGrupoAberta] =
    useState(false)
  const [informacoesSaudeAberta, setInformacoesSaudeAberta] = useState(false)
  const [termoLgpdAberto, setTermoLgpdAberto] = useState(false)
  const [modalTermoLgpdAberto, setModalTermoLgpdAberto] = useState(false)
  const [modalSelecaoEstudanteAberta, setModalSelecaoEstudanteAberta] =
    useState(false)
  const confirmacaoEstudantePendente = useRef(false)
  const [acaoPendente, setAcaoPendente] = useState<AcaoEnvio | null>(null)
  const idCheckboxDeclaracao = useId()
  const [temErroInscricaoEolDuplicada, setTemErroInscricaoEolDuplicada] =
    useState(false)
  const editando = useMemo(() => Boolean(inscricaoId), [inscricaoId])
  const eolDesabilitado = useMemo(
    () => origemConsulta === 'cpf',
    [origemConsulta],
  )
  const cpfDesabilitado = useMemo(
    () => origemConsulta === 'codigoEol',
    [origemConsulta],
  )
  const consultandoCpf = useMemo(
    () =>
      consultaCpf.isFetching ||
      (origemConsulta === 'cpf' && consultaParticipante.isFetching),
    [consultaCpf.isFetching, consultaParticipante.isFetching, origemConsulta],
  )
  const form = useForm<FormValues>({
    resolver: (valores, contexto, opcoes) =>
      zodResolver(schemaEnvio.current)(valores, contexto, opcoes),
    defaultValues: {
      grupo: '',
      tipoEstudante: '',
      participanteMigranteSemCPF: false,
      registroNacionalMigratorio: '',
      codigoEol: '',
      cpf: '',
      cpf_participante: '',
      possuiInscricaoCpfParticipante: false,
      possuiInscricaoEolParticipante: false,
      aceitouTermoLgpd: false,
      nomeCompleto: '',
      dataNascimento: '',
      nomeResponsavel: '',
      nomeSocialResponsavel: '',
      cep: '',
      tipoLogradouro: '',
      logradouro: '',
      numero: '',
      complemento: '',
      bairro: '',
      cidade: '',
      telefone1: '',
      telefone2: '',
      email: '',
      dreCodigoEol: '',
      polo: '',
      criancaComDeficiencia: '',
      qualDeficiencia: [],
      outraDeficiencia: '',
      criancaComProblemaSaude: '',
      qualProblemaSaude: [],
      outroProblemaSaude: '',
      medicacaoTratamentoContinuo: '',
      qualMedicacaoTratamentoContinuo: '',
      restricaoMedicamentoProntoAtendimento: '',
      qualRestricaoMedicamentoProntoAtendimento: '',
      temConvenioMedico: '',
      qualConvenioMedico: '',
      unidadeEducacional: '',
      unidadeEducacionalCodigoEol: '',
      unidadeEducacionalTipo: '',
      nomeTurma: '',
      ano: '',
      podeIrEmboraSozinho: '',
      responsavelRetirada: '',
      autorizaUsoPiscina: '',
      tipoEscola: '',
      responsavelLegalRealizaInscricao: '',
      responsavelPelaInscricaoNome: '',
      responsavelPelaInscricaoCpf: '',
    },
  })
  const [grupo, tipoEstudante, dreCodigoEol] = useWatch({
    control: form.control,
    name: ['grupo', 'tipoEstudante', 'dreCodigoEol'],
  })
  const podeIrEmboraSozinho = useWatch({
    control: form.control,
    name: 'podeIrEmboraSozinho',
  })
  const dresQuery = useGetDres()
  const polosQuery = useGetPolosElegiveis(dreCodigoEol)
  const choicesQuery = useGetValoresChoices()
  const dres = useMemo(() => dresQuery.data ?? [], [dresQuery.data])
  const polos = useMemo(() => polosQuery.data ?? [], [polosQuery.data])
  const tiposEstudante = useMemo(
    () => choicesQuery.data?.tipo_estudante ?? [],
    [choicesQuery.data?.tipo_estudante],
  )
  const grupos = useMemo(
    () => choicesQuery.data?.grupo_inscricao ?? [],
    [choicesQuery.data?.grupo_inscricao],
  )
  const editandoRascunho = inscricaoQuery.data?.status === 'RASCUNHO'
  const editandoRascunhoExterno =
    editandoRascunho &&
    inscricaoQuery.data?.tipo_estudante === TIPO_ESTUDANTE_EXTERNO
  const identificacaoBloqueada =
    editando &&
    (!editandoRascunho ||
      inscricaoQuery.data?.tipo_estudante === TIPO_ESTUDANTE_REDE)
  const tipoTravado = identificacaoBloqueada || grupoExigeEstudanteDaRede(grupo)
  const podeSalvarRascunho = !editando || editandoRascunho
  const aguardandoEdicao = useMemo(
    () =>
      editando &&
      !inscricaoQuery.isError &&
      uuidAplicado !== inscricaoQuery.data?.uuid,
    [editando, inscricaoQuery.data?.uuid, inscricaoQuery.isError, uuidAplicado],
  )
  const camposLiberados = useMemo(
    () => Boolean(grupo) && Boolean(tipoEstudante),
    [grupo, tipoEstudante],
  )

  function aoMudarGrupo(valor: string) {
    const exigeEstudanteDaRede = grupoExigeEstudanteDaRede(valor)
    if (editandoRascunhoExterno && !exigeEstudanteDaRede) return

    if (
      exigeEstudanteDaRede &&
      tipoEstudante !== TIPO_ESTUDANTE_REDE &&
      form.getValues('nomeCompleto')
    ) {
      limparCamposDoParticipante()
    }
    form.setValue(
      'tipoEstudante',
      exigeEstudanteDaRede ? TIPO_ESTUDANTE_REDE : '',
    )
  }

  function aoMudarDre() {
    form.setValue('polo', '')
  }

  function aoMudarTipoEstudante(valor: string) {
    const [
      responsavelLegalRealizaInscricao,
      responsavelPelaInscricaoNome,
      responsavelPelaInscricaoCpf,
    ] = form.getValues([
      'responsavelLegalRealizaInscricao',
      'responsavelPelaInscricaoNome',
      'responsavelPelaInscricaoCpf',
    ])
    form.reset({
      ...CAMPOS_DO_PARTICIPANTE_VAZIOS,
      grupo: form.getValues('grupo'),
      tipoEstudante: valor,
      codigoEol: '',
      cpf: '',
      dreCodigoEol: '',
      polo: '',
      possuiInscricaoEolParticipante: false,
      responsavelLegalRealizaInscricao,
      responsavelPelaInscricaoNome,
      responsavelPelaInscricaoCpf,
      aceitouTermoLgpd: form.getValues('aceitouTermoLgpd'),
    })
    setOrigemConsulta(null)
    setCodigoEolConsulta(undefined)
    setCpfConsulta(undefined)
    setCodigoEolSincronizado(null)
    setCpfSincronizado(null)
    setModalSelecaoEstudanteAberta(false)
    confirmacaoEstudantePendente.current = false
    buscaVigente.current = null
  }

  function limparCamposDoParticipante(
    codigoEol = form.getValues('codigoEol'),
    cpf = form.getValues('cpf'),
  ) {
    form.reset({
      ...form.getValues(),
      ...CAMPOS_DO_PARTICIPANTE_VAZIOS,
      codigoEol,
      cpf,
    })
    setCodigoEolSincronizado(null)
    setCpfSincronizado(null)
  }

  function preencherComParticipante(
    participante: ParticipanteEol,
    cpf = form.getValues('cpf'),
  ) {
    const valoresAtuais = form.getValues()
    const codigoEol =
      origemConsulta === 'cpf'
        ? participante.codigo_eol
        : valoresAtuais.codigoEol
    const manterContato = editando && buscaVigente.current === 'codigoEol'

    form.reset({
      ...valoresAtuais,
      codigoEol,
      cpf,
      nomeCompleto: participante.nome_participante,
      dataNascimento: participante.data_nascimento,
      nomeResponsavel: participante.responsavel_nome,
      nomeSocialResponsavel: participante.responsavel_nome_social,
      cep: participante.cep,
      tipoLogradouro: participante.tipo_logradouro,
      logradouro: participante.logradouro,
      numero: participante.numero,
      complemento: participante.complemento,
      bairro: participante.bairro,
      cidade: participante.cidade,
      telefone1: manterContato
        ? valoresAtuais.telefone1
        : participante.telefone_contato_1,
      telefone2: manterContato
        ? valoresAtuais.telefone2
        : participante.telefone_contato_2,
      email: manterContato ? valoresAtuais.email : participante.email,
      unidadeEducacional: participante.unidade_educacional,
      unidadeEducacionalCodigoEol: participante.unidade_educacional_codigo_eol,
      unidadeEducacionalTipo: participante.unidade_educacional_tipo,
      nomeTurma: participante.nome_turma,
      ano: participante.ano,
    })
    setCodigoEolSincronizado(origemConsulta === 'cpf' ? null : codigoEol)
  }

  function consultaAindaVale(origem: 'codigoEol' | 'cpf', valor: string) {
    if (origemConsulta !== origem) return false
    const valorNoFormulario =
      origem === 'cpf'
        ? extrairDigitos(form.getValues('cpf'))
        : extrairDigitos(form.getValues('codigoEol'))
    return valorNoFormulario === valor
  }

  function consultarParticipante(codigoEol: string) {
    if (modalTermoLgpdAberto || !codigoEol) return

    buscaVigente.current = 'codigoEol'
    setOrigemConsulta('codigoEol')
    setModalSelecaoEstudanteAberta(false)
    setCpfConsulta(undefined)

    if (codigoEol === codigoEolConsulta) {
      if (consultaParticipante.fetchStatus !== 'fetching') {
        void consultaParticipante.refetch().catch(() => undefined)
      }
      return
    }

    setCodigoEolConsulta(codigoEol)
  }

  function consultarPorCpf(cpf: string) {
    if (modalTermoLgpdAberto || !cpf) return

    buscaVigente.current = 'cpf'
    setOrigemConsulta('cpf')
    setCodigoEolConsulta(undefined)
    confirmacaoEstudantePendente.current = false

    if (cpf === cpfConsulta) {
      if (consultaCpf.fetchStatus !== 'fetching') {
        void consultaCpf.refetch().catch(() => undefined)
      }
      return
    }

    setModalSelecaoEstudanteAberta(false)
    setCpfConsulta(cpf)
  }

  function aoMudarCodigoEol(valor: string) {
    if (origemConsulta === 'cpf') return

    // Limpa o erro de inscrição duplicada quando o usuário modifica o código EOL
    setTemErroInscricaoEolDuplicada(false)

    if (valor) {
      setOrigemConsulta('codigoEol')
    } else if (origemConsulta === 'codigoEol') {
      setOrigemConsulta(null)
    }

    const codigoAlteradoAposConsulta =
      codigoEolSincronizado !== null && valor !== codigoEolSincronizado

    if (codigoAlteradoAposConsulta) {
      limparCamposDoParticipante(valor, '')
      setCodigoEolConsulta(undefined)
      return
    }

    if (consultaParticipante.error) {
      setCodigoEolConsulta(undefined)
    }
  }

  function aoMudarCpf(valor: string) {
    if (origemConsulta === 'codigoEol') return

    if (valor) {
      setOrigemConsulta('cpf')
    } else if (origemConsulta === 'cpf') {
      setOrigemConsulta(null)
    }

    const cpfAlteradoAposConsulta =
      cpfSincronizado !== null && valor !== cpfSincronizado

    if (cpfConsulta && valor !== cpfConsulta) {
      setCodigoEolConsulta(undefined)
      setModalSelecaoEstudanteAberta(false)
      confirmacaoEstudantePendente.current = false
    }

    if (cpfAlteradoAposConsulta) {
      limparCamposDoParticipante('', valor)
      form.setValue('dreCodigoEol', '')
      form.setValue('polo', '')
      setCpfConsulta(undefined)
      return
    }

    if (consultaCpf.error) {
      setCpfConsulta(undefined)
    }
  }

  const erroApi = useMemo(() => {
    return (
      consultaCpf.error ??
      consultaParticipante.error ??
      dresQuery.error ??
      polosQuery.error ??
      choicesQuery.error ??
      inscricaoQuery.error ??
      cadastroMutation.error ??
      atualizacaoMutation.error
    )
  }, [
    consultaCpf.error,
    consultaParticipante.error,
    dresQuery.error,
    polosQuery.error,
    choicesQuery.error,
    inscricaoQuery.error,
    cadastroMutation.error,
    atualizacaoMutation.error,
  ])

  useEffect(() => {
    if (erroApi && extrairMensagemDeErro(erroApi)) {
      const mensagem = extrairMensagemDeErro(erroApi)

      if (mensagem === MENSAGEM_INSCRICAO_EOL_EXISTENTE) {
        setTemErroInscricaoEolDuplicada(true)
        showToast({
          id: 'erro-api',
          title: 'Erro ao processar a inscrição',
          variant: 'destructive',
          description: mensagem,
        })
        return
      }

      showToast({
        id: 'erro-api',
        title: 'Erro ao processar a inscrição',
        variant: 'destructive',
        description: mensagem,
      })
    }
  }, [erroApi, showToast])

  useEffect(() => {
    form.setValue(
      'possuiInscricaoEolParticipante',
      temErroInscricaoEolDuplicada,
      {
        shouldValidate: false,
      },
    )
  }, [temErroInscricaoEolDuplicada, form])

  useEffect(() => {
    if (!inscricaoQuery.data || choicesQuery.isPending) return
    if (uuidAplicado === inscricaoQuery.data.uuid) return

    const dados = valoresFormularioDaInscricao(
      inscricaoQuery.data,
      choicesQuery.data,
    )
    form.reset(dados)
    const participanteDaRede =
      dados.tipoEstudante === TIPO_ESTUDANTE_REDE && dados.nomeCompleto.trim()
        ? dados
        : null
    setCodigoEolSincronizado(participanteDaRede?.codigoEol || null)
    setCpfSincronizado(participanteDaRede?.cpf || null)
    setUuidAplicado(inscricaoQuery.data.uuid)
  }, [
    choicesQuery.data,
    choicesQuery.isPending,
    form,
    inscricaoQuery.data,
    uuidAplicado,
  ])

  useEffect(() => {
    if (!codigoEolConsulta) return
    if (consultaParticipante.isFetching) return

    const origem = buscaVigente.current
    const cpfAindaVale = Boolean(
      cpfConsulta && consultaAindaVale('cpf', cpfConsulta),
    )
    if (
      !consultaParticipanteVigente(
        origem,
        consultaAindaVale('codigoEol', codigoEolConsulta),
        cpfAindaVale,
      )
    ) {
      return
    }

    if (consultaParticipante.isError) {
      confirmacaoEstudantePendente.current = false
      limparAposFalhaConsultaParticipante(
        origem,
        codigoEolConsulta,
        cpfConsulta,
        limparCamposDoParticipante,
      )
      return
    }

    if (!consultaParticipante.data) return

    preencherComParticipante(
      consultaParticipante.data,
      cpfUsadoNaConsulta(origem, cpfConsulta, form.getValues('cpf')),
    )
    setCpfSincronizado(cpfSincronizadoDaConsulta(origem, cpfConsulta))
    avisarEstudanteSelecionado(origem, confirmacaoEstudantePendente, showToast)
    // eslint-disable-next-line react-hooks/exhaustive-deps -- as funções só usam form e setters estáveis; incluí-las reexecutaria o efeito a cada render
  }, [
    codigoEolConsulta,
    cpfConsulta,
    consultaParticipante.data,
    consultaParticipante.dataUpdatedAt,
    consultaParticipante.errorUpdatedAt,
    consultaParticipante.isFetching,
    consultaParticipante.isError,
    showToast,
  ])

  useEffect(() => {
    if (!cpfConsulta || origemConsulta !== 'cpf') return
    if (consultaCpf.isFetching) return
    if (!consultaAindaVale('cpf', cpfConsulta)) return

    if (consultaCpf.isError) {
      limparCamposDoParticipante('', cpfConsulta)
      setCodigoEolConsulta(undefined)
      setModalSelecaoEstudanteAberta(false)
      return
    }

    if (!consultaCpf.isSuccess) return

    if (estudantesCpf.length === 1) {
      setModalSelecaoEstudanteAberta(false)
      const codigoEol = estudantesCpf[0].codigo_eol
      if (codigoEol === codigoEolConsulta) {
        if (consultaParticipante.fetchStatus !== 'fetching') {
          void consultaParticipante.refetch().catch(() => undefined)
        }
        return
      }
      setCodigoEolConsulta(codigoEol)
      return
    }

    if (estudantesCpf.length > 1) {
      limparCamposDoParticipante('', cpfConsulta)
      setCodigoEolConsulta(undefined)
      setModalSelecaoEstudanteAberta(true)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- as funções só usam form e setters estáveis; incluí-las reexecutaria o efeito a cada render
  }, [
    cpfConsulta,
    estudantesCpf,
    origemConsulta,
    consultaCpf.dataUpdatedAt,
    consultaCpf.errorUpdatedAt,
    consultaCpf.isFetching,
    consultaCpf.isError,
    consultaCpf.isSuccess,
  ])

  useEffect(() => {
    if (podeIrEmboraSozinho === 'sim') {
      form.setValue('responsavelRetirada', '')
    }
  }, [form, podeIrEmboraSozinho])

  function confirmarEstudanteCpf(codigoEol: string) {
    const estudante = estudantesCpf.find(
      (item) => item.codigo_eol === codigoEol,
    )
    if (!estudante?.selecionavel) return

    confirmacaoEstudantePendente.current = true
    setModalSelecaoEstudanteAberta(false)
    buscaVigente.current = 'cpf'

    if (codigoEol === codigoEolConsulta) {
      if (consultaParticipante.fetchStatus !== 'fetching') {
        void consultaParticipante.refetch().catch(() => undefined)
      }
      return
    }

    setCodigoEolConsulta(codigoEol)
  }

  function cancelarSelecaoEstudanteCpf() {
    setModalSelecaoEstudanteAberta(false)
    confirmacaoEstudantePendente.current = false
    limparCamposDoParticipante('', '')
    form.setValue('dreCodigoEol', '')
    form.setValue('polo', '')
    setCpfConsulta(undefined)
    setCodigoEolConsulta(undefined)
    setOrigemConsulta(null)
    buscaVigente.current = null
  }

  function salvar(dados: FormValues) {
    const gravacaoMutation = inscricaoId
      ? atualizacaoMutation
      : cadastroMutation
    if (gravacaoMutation.isError) {
      gravacaoMutation.reset()
    }

    const dreNome =
      dres.find((dre) => dre.codigo_dre === dados.dreCodigoEol)?.nome_dre ?? ''
    const dadosSemInscricaoCpfParticipante = { ...dados }
    Reflect.deleteProperty(
      dadosSemInscricaoCpfParticipante,
      'possuiInscricaoCpfParticipante',
    )
    Reflect.deleteProperty(dadosSemInscricaoCpfParticipante, 'aceitouTermoLgpd')
    const {
      criancaComDeficiencia,
      qualDeficiencia,
      outraDeficiencia,
      criancaComProblemaSaude,
      qualProblemaSaude,
      outroProblemaSaude,
      medicacaoTratamentoContinuo,
      qualMedicacaoTratamentoContinuo,
      restricaoMedicamentoProntoAtendimento,
      qualRestricaoMedicamentoProntoAtendimento,
      temConvenioMedico,
      qualConvenioMedico,
      ...dadosInscricao
    } = dadosSemInscricaoCpfParticipante
    const textoOuVazio = (valor: string) => valor.trim() || ''
    const dadosCadastro: DadosCadastroInscricao = {
      ...dadosInscricao,
      cpf: dados.cpf,
      cpf_participante:
        dados.tipoEstudante === TIPO_ESTUDANTE_EXTERNO
          ? dados.cpf_participante
          : '',
      dreNome,
      possui_deficiencia: criancaComDeficiencia === 'sim',
      deficiencias:
        criancaComDeficiencia === 'sim'
          ? qualDeficiencia.map((opcao) => opcao.value)
          : [],
      outra_deficiencia:
        criancaComDeficiencia === 'sim' ? textoOuVazio(outraDeficiencia) : '',
      possui_problema_saude: criancaComProblemaSaude === 'sim',
      problemas_saude:
        criancaComProblemaSaude === 'sim'
          ? qualProblemaSaude.map((opcao) => opcao.value)
          : [],
      outro_problema_saude:
        criancaComProblemaSaude === 'sim'
          ? textoOuVazio(outroProblemaSaude)
          : '',
      usuario_medicacao_ou_tratamento_continuo:
        medicacaoTratamentoContinuo === 'sim',
      medicacao_ou_tratamento_continuo:
        medicacaoTratamentoContinuo === 'sim'
          ? textoOuVazio(qualMedicacaoTratamentoContinuo)
          : '',
      possui_restricao_medicamento_pronto_atendimento:
        restricaoMedicamentoProntoAtendimento === 'sim',
      restricao_medicamento_pronto_atendimento:
        restricaoMedicamentoProntoAtendimento === 'sim'
          ? textoOuVazio(qualRestricaoMedicamentoProntoAtendimento)
          : '',
      possui_convenio_medico: temConvenioMedico === 'sim',
      convenio_medico:
        temConvenioMedico === 'sim' ? textoOuVazio(qualConvenioMedico) : '',
      tipoEscola:
        dados.tipoEstudante === TIPO_ESTUDANTE_EXTERNO ? dados.tipoEscola : '',
      aceitouTermoLgpd: dados.aceitouTermoLgpd,
    }

    gravacaoMutation.mutate(dadosCadastro, {
      onSuccess: (inscricao) => {
        showToast({
          id: 'inscricao-salva',
          title: editando
            ? 'Inscrição alterada com sucesso'
            : 'Inscrição salva com sucesso',
          description: `Sua inscrição foi salva com o status: ${inscricao.status_label}`,
          variant: 'success',
        })
        void navigate('/inscricoes-participantes')
      },
    })
  }

  if (inscricaoId && inscricaoQuery.isError) {
    return null
  }

  if (aguardandoEdicao) {
    return <IndicadorCarregamento mensagem="Carregando inscrição..." />
  }

  function fecharModalDeclaracao(preservarConsentimento = false) {
    setModalTermoLgpdAberto(false)
    if (!preservarConsentimento) {
      form.setValue('aceitouTermoLgpd', false)
    }
  }

  function expandirSecoesComErros(erros: FieldErrors<FormValues>) {
    if (CAMPOS_DO_GRUPO.some((campo) => erros[campo])) {
      setInformacoesPorGrupoAberta(true)
    }
    if (CAMPOS_DE_SAUDE.some((campo) => erros[campo])) {
      setInformacoesSaudeAberta(true)
    }
  }

  function definirSchemaEnvio(acao: AcaoEnvio) {
    schemaEnvio.current =
      podeSalvarRascunho && acao === 'rascunho'
        ? formSchemaRascunho
        : formSchema
  }

  function validarESalvar(acao: AcaoEnvio) {
    definirSchemaEnvio(acao)
    void form.handleSubmit(salvar, (erros) => {
      expandirSecoesComErros(erros)
      if (!editando || acao !== 'rascunho') return

      showToast({
        id: 'rascunho-invalido',
        title: 'Não foi possível salvar o rascunho',
        description: 'Revise os campos indicados no formulário.',
        variant: 'destructive',
      })
    })()
  }

  async function validarAntesDeAbrirModal(acao: AcaoEnvio) {
    definirSchemaEnvio(acao)
    const schemaComConsentimento = schemaEnvio.current
    schemaEnvio.current = schemaComConsentimento.safeExtend({
      aceitouTermoLgpd: aceitouTermoLgpdBase,
    })

    try {
      await form.handleSubmit(() => {
        setAcaoPendente(acao)
        form.setValue('aceitouTermoLgpd', false)
        setModalTermoLgpdAberto(true)
      }, expandirSecoesComErros)()
    } finally {
      schemaEnvio.current = schemaComConsentimento
    }
  }

  async function confirmarDeclaracao() {
    if (!acaoPendente) return

    if (!(await form.trigger('aceitouTermoLgpd'))) return

    const acao = acaoPendente
    fecharModalDeclaracao(true)
    validarESalvar(acao)
  }

  return (
    <>
      <form
        noValidate
        aria-label={
          inscricaoId
            ? 'Formulário de edição de participante'
            : 'Formulário de cadastro de participante'
        }
        onSubmit={(evento) => {
          evento.preventDefault()
          const submitter = evento.nativeEvent.submitter
          const acao: AcaoEnvio =
            submitter instanceof HTMLElement &&
            submitter.dataset.acao === 'rascunho'
              ? 'rascunho'
              : 'finalizar'

          if (inscricaoId) {
            validarESalvar(acao)
            return
          }

          void validarAntesDeAbrirModal(acao)
        }}
        className="rounded-sm bg-background p-8 shadow-card max-md:p-4"
      >
        <FieldGroup className="gap-8">
          <BlocoTexto>
            Usuário deve visualizar texto com orientações que precisa
            compartilhar com familiares e responsáveis.
          </BlocoTexto>

          <div className="flex flex-col gap-4">
            <SecaoFormulario titulo="Informações Básicas" aberta>
              <InformacoesBasicas
                control={form.control}
                setValue={form.setValue}
                trigger={form.trigger}
                grupo={grupo}
                tipoTravado={tipoTravado}
                camposLiberados={camposLiberados}
                tipoEstudante={tipoEstudante}
                dreCodigoEol={dreCodigoEol}
                dres={dres}
                polos={polos}
                tiposEstudante={tiposEstudante}
                grupos={grupos}
                consultandoCodigoEol={consultaParticipante.isFetching}
                consultandoCpf={consultandoCpf}
                onBuscarCodigoEol={consultarParticipante}
                aoMudarCodigoEol={aoMudarCodigoEol}
                onBuscarCpf={consultarPorCpf}
                aoMudarCpf={aoMudarCpf}
                aoMudarGrupo={aoMudarGrupo}
                aoMudarTipoEstudante={aoMudarTipoEstudante}
                aoMudarDre={aoMudarDre}
                eolDesabilitado={eolDesabilitado}
                cpfDesabilitado={cpfDesabilitado}
                identificacaoBloqueada={identificacaoBloqueada}
                cpfParticipanteDaInscricao={
                  editando ? inscricaoQuery.data?.cpf_participante : undefined
                }
              />
            </SecaoFormulario>

            {camposLiberados && (
              <SecaoFormulario
                titulo="Informações por Grupo"
                aberta={informacoesPorGrupoAberta}
                aoMudarAbertura={setInformacoesPorGrupoAberta}
              >
                <InformacoesPorGrupo
                  control={form.control}
                  grupos={grupos}
                  tipoEstudante={tipoEstudante}
                  idadeDetalhada={
                    editando ? inscricaoQuery.data?.idade_detalhada : undefined
                  }
                  dataNascimentoInicial={
                    editando
                      ? (inscricaoQuery.data?.data_nascimento ?? '')
                      : undefined
                  }
                />
              </SecaoFormulario>
            )}

            {camposLiberados && (
              <SecaoFormulario
                titulo="Informações de Saúde"
                aberta={informacoesSaudeAberta}
                aoMudarAbertura={setInformacoesSaudeAberta}
              >
                <InformacoesSaude
                  control={form.control}
                  setValue={form.setValue}
                />
              </SecaoFormulario>
            )}

            {inscricaoId && (
              <SecaoFormulario
                titulo="Declaração de ciência sobre o tratamento de Dados Pessoais"
                aberta={termoLgpdAberto}
                aoMudarAbertura={setTermoLgpdAberto}
              >
                <DeclaracaoConsentimentoLGPD control={form.control} />
              </SecaoFormulario>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2 max-md:flex-col-reverse max-md:[&>button]:w-full">
            <Button
              type="button"
              variant="outline"
              className="h-9.5 rounded-sm border-brand-dark px-4 font-bold text-brand-dark hover:bg-accent hover:text-brand-dark"
              onClick={() => navigate('/inscricoes-participantes')}
            >
              Cancelar
            </Button>
            {podeSalvarRascunho && (
              <Button
                type="submit"
                variant="outline"
                disabled={
                  cadastroMutation.isPending || atualizacaoMutation.isPending
                }
                className="h-9.5 rounded-sm border-brand-dark px-4 font-bold text-brand-dark hover:bg-accent hover:text-brand-dark"
                data-acao="rascunho"
                onMouseDown={impedirBlurAntesDoClique}
              >
                Salvar Rascunho
              </Button>
            )}
            <Button
              type="submit"
              disabled={
                cadastroMutation.isPending || atualizacaoMutation.isPending
              }
              className="h-9.5 rounded-sm bg-brand-dark px-4 font-bold text-background hover:bg-brand-dark-hover disabled:bg-button-primary-disabled-bg disabled:opacity-100"
              onMouseDown={impedirBlurAntesDoClique}
            >
              Finalizar Inscrição
            </Button>
          </div>
        </FieldGroup>
      </form>

      <ModalSelecaoEstudanteCpf
        aberto={modalSelecaoEstudanteAberta}
        estudantes={estudantesCpf}
        onConfirmar={confirmarEstudanteCpf}
        onFechar={cancelarSelecaoEstudanteCpf}
      />

      <Modal
        aberto={modalTermoLgpdAberto}
        titulo="Declaração de ciência sobre o tratamento de Dados Pessoais"
        tituloClassName="text-xl font-bold leading-tight font-sans"
        className="max-h-6xl overflow-y-auto sm:max-w-2xl"
        exibirBotaoFechar
        fecharAoClicarFora={false}
        onOpenChange={(aberto) => {
          if (aberto) {
            setModalTermoLgpdAberto(true)
          } else {
            fecharModalDeclaracao()
          }
        }}
        acoes={
          <>
            <Button
              type="button"
              variant="outline"
              onClick={() => fecharModalDeclaracao()}
            >
              Cancelar
            </Button>
            <Button type="button" onClick={confirmarDeclaracao}>
              {acaoPendente === 'rascunho'
                ? 'Salvar Rascunho'
                : 'Finalizar Inscrição'}
            </Button>
          </>
        }
      >
        <>
          <DialogDescription className="py-6 px-2 space-y-4 text-base text-foreground text-sm">
            <span className="block">
              Declaro que estou realizando este cadastro em nome do participante
              e do responsável identificados nesse formulário e que as
              informações fornecidas são verdadeiras e foram prestadas para a
              finalidade informada.
            </span>
            <span className="block">
              Os dados serão utilizados durante todas as atividades do programa
              Recreio nas Férias.
            </span>
            <span className="block">
              Estou ciente de que os dados pessoais informados serão tratados
              pelo órgão responsável, de acordo com a legislação aplicável,
              incluindo a Lei nº 13.709/2018 (LGPD), para as finalidades
              apresentadas neste formulário.
            </span>
          </DialogDescription>
          <Controller
            control={form.control}
            name="aceitouTermoLgpd"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <div className="flex items-center gap-2">
                  <Checkbox
                    id={idCheckboxDeclaracao}
                    checked={field.value}
                    onBlur={field.onBlur}
                    aria-invalid={fieldState.invalid}
                    onCheckedChange={(checked) => {
                      field.onChange(checked === true)
                      if (checked === true) {
                        form.clearErrors('aceitouTermoLgpd')
                      }
                    }}
                  />
                  <Label
                    htmlFor={idCheckboxDeclaracao}
                    className="text-sm font-sans"
                  >
                    Li e estou ciente da declaração acima.
                  </Label>
                </div>
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />
        </>
      </Modal>
    </>
  )
}
