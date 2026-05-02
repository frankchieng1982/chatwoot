<script setup>
import { ref, computed, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import { useStore } from 'dashboard/composables/store';
import { useAlert } from 'dashboard/composables';
import { useTrack } from 'dashboard/composables';
import { CONVERSATION_EVENTS } from 'dashboard/helper/AnalyticsHelper/events';
import conversationAPI from 'dashboard/api/inbox/conversation';
import NextButton from 'dashboard/components-next/button/Button.vue';
import ContactDetailsItem from './ContactDetailsItem.vue';

const props = defineProps({
  conversationId: {
    type: [Number, String],
    required: true,
  },
});

const { t } = useI18n();
const store = useStore();
const showFollowUpForm = ref(false);
const followUpDate = ref('');
const followUpTime = ref('');
const followUpNote = ref('');

const currentChat = computed(() => store.getters.getSelectedChat);

const hasFollowUp = computed(() => !!currentChat.value?.follow_up_at);

const followUpAt = computed(() => currentChat.value?.follow_up_at);
const followUpNoteValue = computed(() => currentChat.value?.follow_up_note);

const formattedFollowUpAt = computed(() => {
  if (!followUpAt.value) return '';
  const date = new Date(followUpAt.value);
  return date.toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
});

const isFollowUpDue = computed(() => {
  if (!followUpAt.value) return false;
  return new Date(followUpAt.value) <= new Date();
});

const openFollowUpForm = () => {
  const now = new Date();
  now.setHours(now.getHours() + 1);
  followUpDate.value = now.toISOString().split('T')[0];
  followUpTime.value = now.toTimeString().slice(0, 5);
  followUpNote.value = followUpNoteValue.value || '';
  showFollowUpForm.value = true;
};

const closeFollowUpForm = () => {
  showFollowUpForm.value = false;
  followUpDate.value = '';
  followUpTime.value = '';
  followUpNote.value = '';
};

const setFollowUp = async () => {
  if (!followUpDate.value || !followUpTime.value) {
    useAlert(t('CONVERSATION.FOLLOW_UP.ERRORS.DATE_TIME_REQUIRED'));
    return;
  }

  const followUpAt = new Date(`${followUpDate.value}T${followUpTime.value}`);

  try {
    await conversationAPI.followUp({
      conversationId: props.conversationId,
      followUpAt: followUpAt.toISOString(),
      followUpNote: followUpNote.value || null,
    });

    store.dispatch('updateConversationInList', {
      id: props.conversationId,
      updates: {
        follow_up_at: followUpAt.toISOString(),
        follow_up_note: followUpNote.value || null,
      },
    });

    useTrack(CONVERSATION_EVENTS.SET_FOLLOW_UP, {
      conversationId: props.conversationId,
    });

    useAlert(t('CONVERSATION.FOLLOW_UP.SUCCESS'));
    closeFollowUpForm();
  } catch (error) {
    useAlert(t('CONVERSATION.FOLLOW_UP.ERRORS.FAILED'));
  }
};

const cancelFollowUp = async () => {
  try {
    await conversationAPI.cancelFollowUp(props.conversationId);

    store.dispatch('updateConversationInList', {
      id: props.conversationId,
      updates: {
        follow_up_at: null,
        follow_up_note: null,
      },
    });

    useTrack(CONVERSATION_EVENTS.CANCEL_FOLLOW_UP, {
      conversationId: props.conversationId,
    });

    useAlert(t('CONVERSATION.FOLLOW_UP.CANCELLED'));
  } catch (error) {
    useAlert(t('CONVERSATION.FOLLOW_UP.ERRORS.CANCEL_FAILED'));
  }
};
</script>

<template>
  <div>
    <div v-if="hasFollowUp && !showFollowUpForm">
      <ContactDetailsItem
        :title="$t('CONVERSATION.FOLLOW_UP.TITLE')"
        :class="{ 'text-s-orange-600': isFollowUpDue }"
      >
        <div class="flex flex-col gap-2">
          <div
            class="flex items-center gap-2"
            :class="{ 'text-s-orange-600': isFollowUpDue }"
          >
            <span v-if="isFollowUpDue" class="i-lucide-alert-circle" />
            <span class="text-sm">{{ formattedFollowUpAt }}</span>
          </div>
          <p v-if="followUpNoteValue" class="text-xs text-slate-500">
            {{ followUpNoteValue }}
          </p>
          <div class="flex gap-2 mt-1">
            <NextButton
              link
              xs
              icon="i-lucide-edit"
              :label="$t('CONVERSATION.FOLLOW_UP.EDIT')"
              @click="openFollowUpForm"
            />
            <NextButton
              link
              xs
              icon="i-lucide-x"
              :label="$t('CONVERSATION.FOLLOW_UP.CANCEL')"
              @click="cancelFollowUp"
            />
          </div>
        </div>
      </ContactDetailsItem>
    </div>

    <div v-else-if="showFollowUpForm">
      <ContactDetailsItem
        :title="$t('CONVERSATION.FOLLOW_UP.TITLE')"
      >
        <div class="flex flex-col gap-3">
          <div class="flex gap-2">
            <div class="flex-1">
              <label class="block text-xs text-slate-500 mb-1">
                {{ $t('CONVERSATION.FOLLOW_UP.DATE') }}
              </label>
              <input
                v-model="followUpDate"
                type="date"
                class="w-full px-2 py-1 text-sm border border-slate-200 rounded"
              />
            </div>
            <div class="flex-1">
              <label class="block text-xs text-slate-500 mb-1">
                {{ $t('CONVERSATION.FOLLOW_UP.TIME') }}
              </label>
              <input
                v-model="followUpTime"
                type="time"
                class="w-full px-2 py-1 text-sm border border-slate-200 rounded"
              />
            </div>
          </div>
          <div>
            <label class="block text-xs text-slate-500 mb-1">
              {{ $t('CONVERSATION.FOLLOW_UP.NOTE') }}
            </label>
            <textarea
              v-model="followUpNote"
              :placeholder="$t('CONVERSATION.FOLLOW_UP.NOTE_PLACEHOLDER')"
              rows="2"
              class="w-full px-2 py-1 text-sm border border-slate-200 rounded resize-none"
            />
          </div>
          <div class="flex gap-2">
            <NextButton
              sm
              :label="$t('CONVERSATION.FOLLOW_UP.SAVE')"
              @click="setFollowUp"
            />
            <NextButton
              sm
              slate
              :label="$t('CONVERSATION.FOLLOW_UP.CANCEL_BUTTON')"
              @click="closeFollowUpForm"
            />
          </div>
        </div>
      </ContactDetailsItem>
    </div>

    <div v-else>
      <ContactDetailsItem
        :title="$t('CONVERSATION.FOLLOW_UP.TITLE')"
      >
        <div class="flex items-center justify-between">
          <span class="text-xs text-slate-500">
            {{ $t('CONVERSATION.FOLLOW_UP.NO_REMINDER') }}
          </span>
          <NextButton
            link
            xs
            icon="i-lucide-plus"
            :label="$t('CONVERSATION.FOLLOW_UP.SET')"
            @click="openFollowUpForm"
          />
        </div>
      </ContactDetailsItem>
    </div>
  </div>
</template>
