/* Lets a control find the label, hint and error of the UiField around it. */
import type { ComputedRef, InjectionKey } from 'vue'

interface FieldContext {
  id: string
  describedBy: ComputedRef<string | undefined>
  invalid: ComputedRef<boolean>
}

export const fieldKey: InjectionKey<FieldContext> = Symbol('field')

export function useField() {
  const field = inject(fieldKey, null)
  const own = useId()

  return {
    id: field?.id ?? own,
    labelId: `${field?.id ?? own}-label`,
    describedBy: computed(() => field?.describedBy.value),
    invalid: computed(() => field?.invalid.value ?? false),
  }
}
