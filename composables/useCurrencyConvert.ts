/**
 * Price conversion for content priced in its own currency (e.g. a naira deal)
 * into the currency the visitor is browsing in. Rates come from the admin's
 * exchange-rate settings via `useSettings`.
 */
export const useCurrencyConvert = () => {
  const { currentCurrency, currencies } = useSettings()

  const rateOf = (code: string) => {
    const target = String(code || 'USD').toUpperCase()
    if (target === 'USD') return 1
    const found = currencies.value.find((c: any) => String(c.code).toUpperCase() === target)
    return found?.rate || 1
  }

  /** Convert amount from `fromCurrency` into the selected currency. */
  const convert = (amount: number | string, fromCurrency = 'USD') => {
    const value = Number(amount) || 0
    const from = String(fromCurrency || 'USD').toUpperCase()
    if (from === currentCurrency.value.code.toUpperCase()) return value
    const fromRate = rateOf(from) || 1
    const usd = value / fromRate
    return usd * (currentCurrency.value.rate || 1)
  }

  /** Convert between two arbitrary currencies using the same rate table. */
  const convertBetween = (amount: number | string, fromCurrency = 'USD', toCurrency = 'USD') => {
    const value = Number(amount) || 0
    const from = String(fromCurrency || 'USD').toUpperCase()
    const to = String(toCurrency || 'USD').toUpperCase()
    if (from === to) return value
    const fromRate = rateOf(from) || 1
    const toRate = rateOf(to) || 1
    return (value / fromRate) * toRate
  }

  /** Format an amount already expressed in the selected currency. */
  const formatAmount = (amount: number | string) => {
    const value = Number(amount) || 0
    try {
      return new Intl.NumberFormat(undefined, {
        style: 'currency',
        currency: currentCurrency.value.code,
        maximumFractionDigits: 0,
      }).format(value)
    } catch {
      return `${currentCurrency.value.symbol || ''}${Math.round(value).toLocaleString()}`
    }
  }

  /** Convert from a deal's currency and format in the selected currency. */
  const formatFrom = (amount: number | string, fromCurrency = 'USD') =>
    formatAmount(convert(amount, fromCurrency))

  return { convert, convertBetween, formatAmount, formatFrom, rateOf }
}
