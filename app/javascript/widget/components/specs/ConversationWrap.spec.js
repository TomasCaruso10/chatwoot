import { shallowMount } from '@vue/test-utils';
import { createStore } from 'vuex';
import { nextTick } from 'vue';
import ConversationWrap from '../ConversationWrap.vue';

vi.mock('widget/composables/useDarkMode', () => ({
  useDarkMode: () => ({ darkMode: 'light' }),
}));

describe('ConversationWrap typing indicator', () => {
  it('does not infer typing from pending; follows typing events instead', async () => {
    const store = createStore({
      state: { status: 'open', typing: false },
      getters: {
        'conversation/getEarliestMessage': () => ({}),
        'conversation/getLastMessage': () => ({ message_type: 0 }),
        'conversation/getAllMessagesLoaded': () => true,
        'conversation/getIsFetchingList': () => false,
        'conversation/getConversationSize': () => 1,
        'conversation/getIsAgentTyping': state => state.typing,
        'conversationAttributes/getConversationParams': state => ({
          status: state.status,
        }),
      },
    });
    const wrapper = shallowMount(ConversationWrap, {
      global: { plugins: [store] },
    });
    expect(wrapper.findComponent({ name: 'AgentTypingBubble' }).exists()).toBe(
      false
    );
    store.state.status = 'pending';
    await nextTick();
    expect(wrapper.findComponent({ name: 'AgentTypingBubble' }).exists()).toBe(
      false
    );
    store.state.typing = true;
    await nextTick();
    expect(wrapper.findComponent({ name: 'AgentTypingBubble' }).exists()).toBe(
      true
    );
    store.state.typing = false;
    await nextTick();
    expect(wrapper.findComponent({ name: 'AgentTypingBubble' }).exists()).toBe(
      false
    );
    wrapper.unmount();
  });
});
