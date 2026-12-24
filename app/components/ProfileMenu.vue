<!-- The customer's own menu: settings, look, language, support and signing out. -->
<script setup lang="ts">
const { t } = useI18n()
const { user, fullName, initials, logout } = useAuth()
</script>

<template>
  <UiMenu :label="t('profile.menu')" :width="292">
    <template #trigger="{ toggle, setRef, attrs }">
      <button :ref="setRef" type="button" class="me" :aria-label="`${t('profile.menu')}: ${fullName}`" v-bind="attrs" @click="toggle">
        <span class="face" :data-initials="initials" />
      </button>
    </template>
    <template #default="{ close }">
      <div class="who"><span class="face">{{ initials }}</span><span class="text"><span class="strong clip">{{ fullName }}</span><span class="small muted clip">{{ user?.email }}</span></span></div>
      <UiMenuItem icon="settings" to="/profile">{{ t('profile.settings') }}</UiMenuItem>
      <UiMenuItem icon="accessibility" @click="close(); openAccessibility()">{{ t('nav.accessibility') }}</UiMenuItem>
      <div class="choice"><p class="small muted">{{ t('theme.label') }}</p><ThemePicker /></div>
      <div class="choice"><p class="small muted">{{ t('language.label') }}</p><LanguagePicker /></div>
      <hr>
      <SupportLinks menu />
      <hr>
      <UiMenuItem icon="log-out" @click="logout">{{ t('profile.signOut') }}</UiMenuItem>
    </template>
  </UiMenu>
</template>

<style scoped>
.me { display: grid; place-items: center; width: var(--h-xl); height: var(--h-xl); border-radius: 50%; }
.face { display: grid; place-items: center; flex-shrink: 0; width: 36px; height: 36px; border-radius: 50%; background: var(--brand-tint); color: var(--brand-ink); font-size: var(--t-13); font-weight: 600; }
.face[data-initials]::before { content: attr(data-initials); }
.me:hover .face { background: var(--brand-tint-hover); }
.who { display: flex; align-items: center; gap: 12px; padding: 8px 10px 12px; }
.text { display: grid; min-width: 0; line-height: 1.35; }
.choice { display: grid; gap: 6px; padding: 8px 10px; }
hr { height: 1px; margin: 6px 10px; border: 0; background: var(--line); }
</style>
