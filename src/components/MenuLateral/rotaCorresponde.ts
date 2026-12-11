export function rotaCorresponde(pathname: string, caminho: string) {
  return pathname === caminho || pathname.startsWith(`${caminho}/`)
}
