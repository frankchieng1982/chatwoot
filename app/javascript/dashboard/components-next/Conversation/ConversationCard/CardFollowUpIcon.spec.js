import { shallowMount } from '@vue/test-utils';
import CardFollowUpIcon from '../CardFollowUpIcon.vue';

describe('CardFollowUpIcon', () => {
  const createWrapper = (props = {}) => {
    return shallowMount(CardFollowUpIcon, {
      global: {
        mocks: {
          $t: msg => msg,
        },
      },
      props,
    });
  };

  describe('when followUpAt is null', () => {
    it('does not render anything', () => {
      const wrapper = createWrapper({ followUpAt: null });
      expect(wrapper.html()).toBe('');
    });
  });

  describe('when followUpAt is set', () => {
    it('renders the follow-up icon container', () => {
      const futureDate = new Date(Date.now() + 86400000).toISOString();
      const wrapper = createWrapper({ followUpAt: futureDate });
      expect(wrapper.find('.flex.items-center').exists()).toBe(true);
    });

    describe('when follow-up is overdue (followUpAt <= now)', () => {
      it('has overdue styling (orange)', () => {
        const pastDate = new Date(Date.now() - 86400000).toISOString();
        const wrapper = createWrapper({ followUpAt: pastDate });
        expect(wrapper.classes()).toContain('bg-s-orange-100');
      });

      it('shows alert-circle icon for overdue', () => {
        const pastDate = new Date(Date.now() - 86400000).toISOString();
        const wrapper = createWrapper({ followUpAt: pastDate });
        expect(wrapper.find('.i-lucide-alert-circle').exists()).toBe(true);
      });

      it('has orange text color for overdue icon', () => {
        const pastDate = new Date(Date.now() - 86400000).toISOString();
        const wrapper = createWrapper({ followUpAt: pastDate });
        expect(wrapper.find('.text-s-orange-600').exists()).toBe(true);
      });
    });

    describe('when follow-up is upcoming (followUpAt > now)', () => {
      it('has upcoming styling (blue)', () => {
        const futureDate = new Date(Date.now() + 86400000).toISOString();
        const wrapper = createWrapper({ followUpAt: futureDate });
        expect(wrapper.classes()).toContain('bg-s-blue-100');
      });

      it('shows clock icon for upcoming', () => {
        const futureDate = new Date(Date.now() + 86400000).toISOString();
        const wrapper = createWrapper({ followUpAt: futureDate });
        expect(wrapper.find('.i-lucide-clock').exists()).toBe(true);
      });

      it('has blue text color for upcoming icon', () => {
        const futureDate = new Date(Date.now() + 86400000).toISOString();
        const wrapper = createWrapper({ followUpAt: futureDate });
        expect(wrapper.find('.text-s-blue-600').exists()).toBe(true);
      });
    });

    describe('hasFollowUp computed', () => {
      it('returns true when followUpAt is a valid date string', () => {
        const futureDate = new Date(Date.now() + 86400000).toISOString();
        const wrapper = createWrapper({ followUpAt: futureDate });
        expect(wrapper.vm.hasFollowUp).toBe(true);
      });

      it('returns false when followUpAt is null', () => {
        const wrapper = createWrapper({ followUpAt: null });
        expect(wrapper.vm.hasFollowUp).toBe(false);
      });

      it('returns false when followUpAt is empty string', () => {
        const wrapper = createWrapper({ followUpAt: '' });
        expect(wrapper.vm.hasFollowUp).toBe(false);
      });
    });

    describe('isFollowUpDue computed', () => {
      it('returns true when followUpAt is in the past', () => {
        const pastDate = new Date(Date.now() - 86400000).toISOString();
        const wrapper = createWrapper({ followUpAt: pastDate });
        expect(wrapper.vm.isFollowUpDue).toBe(true);
      });

      it('returns false when followUpAt is in the future', () => {
        const futureDate = new Date(Date.now() + 86400000).toISOString();
        const wrapper = createWrapper({ followUpAt: futureDate });
        expect(wrapper.vm.isFollowUpDue).toBe(false);
      });

      it('returns false when followUpAt is null', () => {
        const wrapper = createWrapper({ followUpAt: null });
        expect(wrapper.vm.isFollowUpDue).toBe(false);
      });
    });
  });
});
