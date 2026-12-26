<!-- Sign in with an email and a password, or enter the demo with one button.
     Only a path on this site is followed, never an address from outside. -->
<script setup lang="ts">
definePageMeta({ layout: 'site' })
const { t, link } = useI18n()
const { login } = useAuth()
const route = useRoute()
const { errors, submitting, formError, submit } = useFormErrors()
usePublicSeo('login', { title: `${t('auth.login')} | NeoBank`, description: t('auth.loginText'), h1: t('auth.login') })

const form = reactive({ email: '', password: '' })
async function send() {
  if (!(await submit(() => login(form.email, form.password)))) return
  const { redirect } = route.query

  await navigateTo(typeof redirect === 'string' && /^\/(?![/\\])/.test(redirect) ? redirect : '/dashboard')
}
</script>

<template>
  <AuthCard :title="t('auth.login')" :text="t('auth.loginText')">
    <form class="form" @submit.prevent="send">
      <FormAlert v-if="formError" :text="formError" />
      <UiField :label="t('auth.email')" :error="errors.email"><UiInput v-model="form.email" type="email" autocomplete="username" autocapitalize="none" /></UiField>
      <UiField :label="t('auth.password')" :error="errors.password"><UiInput v-model="form.password" type="password" autocomplete="current-password" /></UiField>
      <UiButton type="submit" size="xl" block :loading="submitting">{{ t('auth.loginDo') }}</UiButton>
      <p class="small">{{ t('auth.noAccount') }} <NuxtLink :to="link('register')">{{ t('site.register') }}</NuxtLink></p>
    </form>
  </AuthCard>
</template>
