/**
 * Loads admin-editable site content once, before the first paint that needs it.
 * Falls back silently so the site always renders.
 */
export default defineNuxtPlugin(async () => {
  const state = useState<Record<string, any>>('site-content', () => ({}))
  if (Object.keys(state.value).length) return

  const config = useRuntimeConfig()
  let base = String(config.public.apiBase || 'https://api.flybeth.com/api/v1').replace(/\/+$/, '')
  if (!base.endsWith('/api/v1')) base = `${base}/api/v1`

  try {
    const res: any = await $fetch(`${base}/site-content`)
    state.value = res?.data ?? res ?? {}
  } catch {
    state.value = {}
  }
})
