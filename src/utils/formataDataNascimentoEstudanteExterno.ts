import { aplicarMascaraData } from '@/utils/mascarasEntrada'
import { formatarDataBr } from '@/lib/formatarPeriodo'

// O formulário guarda AAAA-MM-DD quando a data está completa e válida;
// enquanto o usuário digita, guarda o texto mascarado parcial.
export function formataDataParaExibicao(valor: string): string {
  return /^\d{4}-\d{2}-\d{2}/.test(valor) ? formatarDataBr(valor) : valor
}

export function formataDataParaValorDoFormulario(texto: string): string {
  const mascarado = aplicarMascaraData(texto)
  if (mascarado.length < 10) return mascarado

  const [dia, mes, ano] = mascarado.split('/').map(Number)
  const data = new Date(ano, mes - 1, dia)
  const valida =
    ano >= 1000 &&
    data.getFullYear() === ano &&
    data.getMonth() === mes - 1 &&
    data.getDate() === dia
  if (!valida) return mascarado

  return `${ano}-${String(mes).padStart(2, '0')}-${String(dia).padStart(2, '0')}`
}
