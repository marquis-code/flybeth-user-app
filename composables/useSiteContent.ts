/**
 * Site content edited from the admin. Loaded once per session and cached in
 * Nuxt state; every accessor falls back to the shipped copy so the site keeps
 * rendering even if the API is unreachable.
 */
export const useSiteContent = () => {
  const state = useState<Record<string, any>>('site-content', () => ({}))
  const config = useRuntimeConfig()
  let loading: Promise<void> | null = null

  const load = async () => {
    if (Object.keys(state.value).length) return
    if (loading) return loading

    let base = String(config.public.apiBase || 'https://api.flybeth.com/api/v1').replace(/\/+$/, '')
    if (!base.endsWith('/api/v1')) base = `${base}/api/v1`

    loading = (async () => {
      try {
        const res: any = await $fetch(`${base}/site-content`)
        state.value = res?.data ?? res ?? {}
      } catch {
        state.value = {}
      } finally {
        loading = null
      }
    })()

    return loading
  }

  if (import.meta.client) load()

  const content = (key: string, fallback = ''): string => {
    const value = state.value?.[key]
    return value === undefined || value === null || value === '' ? fallback : String(value)
  }

  return { content, state, load }
}
