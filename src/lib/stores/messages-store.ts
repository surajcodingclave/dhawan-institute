'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { createJSONStorage } from '@/lib/institute-storage';
import { sentMessages as seed, messageTemplates as templatesSeed, type SentMessage, type MessageTemplate } from '@/data/messages';
import { nextPrefixedId, todayISO } from '@/lib/ids';

interface MessagesState {
  messages: SentMessage[];
  templates: MessageTemplate[];
  sendMessage: (input: Omit<SentMessage, 'id' | 'date' | 'status' | 'delivered' | 'pending' | 'failed'> & Partial<SentMessage>) => SentMessage;
}

export const useMessagesStore = create<MessagesState>()(
  persist(
    (set, get) => ({
      messages: seed,
      templates: templatesSeed,
      sendMessage: (input) => {
        const count = input.recipientCount || 1;
        const message: SentMessage = {
          to: input.to,
          recipient: input.recipient || input.to,
          recipientCount: count,
          subject: input.subject,
          body: input.body,
          channel: input.channel,
          senderRole: input.senderRole,
          id: nextPrefixedId('MSG', get().messages.map((m) => m.id)),
          date: input.date ?? todayISO(),
          status: 'Delivered',
          delivered: input.delivered ?? count,
          pending: input.pending ?? 0,
          failed: input.failed ?? 0,
        };
        set({ messages: [message, ...get().messages] });
        return message;
      },
    }),
    { name: 'educlave-messages', storage: createJSONStorage(() => localStorage) }
  )
);
