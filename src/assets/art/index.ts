import homeA from './home_a.svg'
import homeB from './home_b.svg'
import placeholder from './placeholder.svg'

const art: Partial<Record<string, string>> = {
  home_a: homeA,
  home_b: homeB,
}

export function artUrl(artKey: string): string {
  return art[artKey] ?? placeholder
}
