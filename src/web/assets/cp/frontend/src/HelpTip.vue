<script setup lang="ts">
import { onBeforeUnmount } from 'vue';
import { Tooltip } from '@verbb/plugin-kit-vue/components';
defineProps<{ text: string; label: string }>();
type TooltipElement = HTMLElement & { hide: () => Promise<void>; clearTimers: () => void };
let tooltip: TooltipElement | undefined;
// Esc closes an open tip wherever focus is, so one opened by hover can be dismissed too.
function dismiss(event: KeyboardEvent) {
  if (event.key !== 'Escape') return;
  event.stopPropagation();
  tooltip?.hide();
}
function openChanged(event: CustomEvent<{ open: boolean }>) {
  tooltip = event.currentTarget as TooltipElement;
  document.removeEventListener('keydown', dismiss, true);
  if (event.detail.open) document.addEventListener('keydown', dismiss, true);
}
// Moving the pointer from the button into the text keeps the tip open.
function keepOpen(event: MouseEvent) {
  if (event.target === event.currentTarget) (event.currentTarget as TooltipElement).clearTimers();
}
// The tip stays open until both the pointer and focus have left it, so losing one doesn't close it while the other remains.
function pointerLeft(event: MouseEvent) {
  const element = event.currentTarget as TooltipElement;
  if (element.matches(':focus-within')) element.clearTimers();
  else element.hide();
}
function focusLeft(event: FocusEvent) {
  const element = event.currentTarget as TooltipElement;
  if (element.matches(':hover')) element.clearTimers();
}
onBeforeUnmount(() => document.removeEventListener('keydown', dismiss, true));
</script>

<template>
  <Tooltip class="af-tooltip" :content="text" placement="top" :close-delay="150" @pk-open-change="openChanged" @mouseover="keepOpen" @mouseleave="pointerLeft" @focusout="focusLeft">
    <button slot="trigger" type="button" class="af-help" :aria-label="label">?</button>
  </Tooltip>
</template>
