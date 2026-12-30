import { useMemo } from 'react'
import { useShallow } from 'zustand/react/shallow'
import { AlertaErroApi } from '@/components/AlertaErroApi'
import { CampoFiltroCombobox } from '@/components/CampoFiltroCombobox'
import { CollapsibleFilter } from '@/components/CollapsibleFilter'
import { IconeFiltro } from '@/components/icons'
import { Button } from '@/components/ui/button'
import { DatePicker } from '@/components/ui/date-picker'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useGetDres } from '@/hooks/useGetDres'
import { useGetUnidadesDaDre } from '@/hooks/useGetUnidadesDaDre'
import type { FiltrosPendencias as Filtros } from '@/services/gestaoNaoServidor/types'
import { useGestaoNaoServidorStore } from '@/stores/useGestaoNaoServidorStore'

export function FiltrosPendencias() {
  const { filtros, definirFiltros, aplicarFiltros, limparFiltros } =
    useGestaoNaoServidorStore(
      useShallow((estado) => ({
        filtros: estado.filtros,
        definirFiltros: estado.definirFiltros,
        aplicarFiltros: estado.aplicarFiltros,
        limparFiltros: estado.limparFiltros,
      })),
    )
  const dres = useGetDres()
  const unidades = useGetUnidadesDaDre(filtros.dre_codigo)

  const opcoesDres = useMemo(
    () =>
      dres.data?.map((dre) => ({
        value: dre.codigo_dre,
        label: dre.nome_dre,
      })) ?? [],
    [dres.data],
  )
  const opcoesUnidades = useMemo(() => {
    const unidadesPorCodigo = new Map(
      unidades.data?.map((unidade) => [unidade.codigo_eol, unidade]),
    )
    return Array.from(unidadesPorCodigo.values(), (unidade) => ({
      value: unidade.codigo_eol,
      label: `${unidade.sigla_tipo_escola} ${unidade.nome_escola}`.trim(),
    }))
  }, [unidades.data])

  function atualizarCampo(campo: keyof Filtros, valor: string) {
    definirFiltros({ ...filtros, [campo]: valor })
  }

  return (
    <CollapsibleFilter icon={<IconeFiltro />} title="Filtrar Pendências">
      <div className="flex flex-col gap-4">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="filtro-nome" className="font-bold">
              Nome
            </Label>
            <Input
              id="filtro-nome"
              type="search"
              placeholder="Filtre por nome"
              className="h-10! rounded-sm border-input-border-muted"
              value={filtros.nome}
              onChange={(evento) => atualizarCampo('nome', evento.target.value)}
            />
          </div>
          <CampoFiltroCombobox
            id="filtro-dre"
            rotulo="DRE"
            placeholder="Selecione uma DRE"
            valor={filtros.dre_codigo}
            opcoes={opcoesDres}
            onValorChange={(valor) =>
              definirFiltros({
                ...filtros,
                dre_codigo: valor,
                unidade_codigo: '',
              })
            }
          />
          <CampoFiltroCombobox
            id="filtro-unidade"
            disabled={!filtros.dre_codigo}
            rotulo="Unidade de lotação/exercício"
            placeholder={
              filtros.dre_codigo
                ? 'Selecione a unidade'
                : 'Selecione primeiro uma DRE'
            }
            valor={filtros.unidade_codigo}
            opcoes={opcoesUnidades}
            onValorChange={(valor) => atualizarCampo('unidade_codigo', valor)}
          />
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="filtro-data" className="font-bold">
              Data da solicitação
            </Label>
            <DatePicker
              id="filtro-data"
              value={filtros.data_solicitacao}
              placeholder="DD/MM/AAAA"
              className="h-10! rounded-sm border-input-border-muted"
              onChange={(valor) => atualizarCampo('data_solicitacao', valor)}
            />
          </div>
          <div className="flex flex-wrap items-end justify-end gap-2 md:col-span-2 xl:col-span-2">
            <Button type="button" variant="ghost" onClick={limparFiltros}>
              Limpar Filtros
            </Button>
            <Button
              type="button"
              variant="outline"
              className="h-10 rounded-sm border-brand-dark text-brand-dark"
              onClick={aplicarFiltros}
            >
              Filtrar Acessos
            </Button>
          </div>
        </div>
        <AlertaErroApi erro={dres.error ?? unidades.error} />
      </div>
    </CollapsibleFilter>
  )
}
