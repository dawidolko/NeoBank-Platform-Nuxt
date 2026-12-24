<!-- Ground of a tool on a public page. -->
<template><div class="box"><slot /></div></template>

<style scoped>
.box { display: grid; gap: 20px; grid-template-columns: minmax(0, 1fr); padding: clamp(16px, 3vw, 32px); border: 2px solid var(--ink); background: var(--surface); }
</style>
