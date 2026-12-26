/* Returns the signed-in user. */
export default defineEventHandler((event) => {
  return { user: event.context.user ?? null }
})
