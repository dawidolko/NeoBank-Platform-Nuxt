<!-- Ground of a tool on a public page. -->
<template><div class="box"><div class="inner"><slot /></div></div></template>

<style scoped>
.box { padding: 12px; border-radius: 28px; background: var(--ground); }
.inner { display: grid; gap: 20px; grid-template-columns: minmax(0, 1fr); padding: clamp(18px, 3vw, 32px); border-radius: 18px; background: var(--surface); box-shadow: 0 0 0 1px var(--line); }
@media (max-width: 640px) { .box { margin-inline: -8px; padding: 6px; border-radius: 22px; } }
</style>
