<!-- Opening one's own demo account. -->
<script setup lang="ts">
definePageMeta({ layout: 'site' })
const { t, link } = useI18n()
const { register } = useAuth()
const { errors, submitting, formError, submit } = useFormErrors()
usePublicSeo('register', { title: `${t('site.register')} | NeoBank`, description: t('auth.registerText'), h1: t('site.register') })

const form = reactive({ firstName: '', lastName: '', email: '', phone: '', password: '' })
async function send() {
  if (await submit(() => register({ ...form, phone: form.phone || undefined }))) await navigateTo('/dashboard')
}
</script>

<template>
  <AuthCard :title="t('site.register')" :text="t('auth.registerText')">
    <form class="form" @submit.prevent="send">
      <FormAlert v-if="formError" :text="formError" />
      <div class="form-2">
        <UiField :label="t('auth.firstName')" :error="errors.firstName"><UiInput v-model="form.firstName" autocomplete="given-name" /></UiField>
        <UiField :label="t('auth.lastName')" :error="errors.lastName"><UiInput v-model="form.lastName" autocomplete="family-name" /></UiField>
      </div>
      <UiField :label="t('auth.email')" :error="errors.email" :hint="t('auth.emailHint')"><UiInput v-model="form.email" type="email" autocomplete="email" autocapitalize="none" /></UiField>
      <UiField :label="t('auth.phone')" optional :error="errors.phone"><UiInput v-model="form.phone" type="tel" autocomplete="tel" /></UiField>
      <UiField :label="t('auth.password')" :error="errors.password" :hint="t('auth.passwordHint')"><UiInput v-model="form.password" type="password" autocomplete="new-password" /></UiField>
      <UiButton type="submit" size="xl" block :loading="submitting">{{ t('auth.registerDo') }}</UiButton>
      <p class="small">{{ t('auth.haveAccount') }} <NuxtLink :to="link('login')">{{ t('auth.loginDo') }}</NuxtLink></p>
    </form>
  </AuthCard>
</template>
