<script setup>
import { computed } from 'vue';

const props = defineProps({
  followUpAt: {
    type: String,
    default: null,
  },
});

const hasFollowUp = computed(() => !!props.followUpAt);

const isFollowUpDue = computed(() => {
  if (!props.followUpAt) return false;
  return new Date(props.followUpAt) <= new Date();
});
</script>

<template>
  <div
    v-if="hasFollowUp"
    v-tooltip.left="
      isFollowUpDue
        ? $t('CONVERSATION.FOLLOW_UP.DUE')
        : $t('CONVERSATION.FOLLOW_UP.PENDING')
    "
    class="flex items-center justify-center flex-shrink-0 rounded-full size-5"
    :class="isFollowUpDue ? 'bg-s-orange-100' : 'bg-s-blue-100'"
  >
    <span
      class="size-3"
      :class="{
        'i-lucide-alert-circle text-s-orange-600': isFollowUpDue,
        'i-lucide-clock text-s-blue-600': !isFollowUpDue,
      }"
    />
  </div>
</template>
