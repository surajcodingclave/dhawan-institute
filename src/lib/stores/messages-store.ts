'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { createJSONStorage } from '@/lib/institute-storage';
import { type SentMessage, type MessageTemplate } from '@/data/messages';
import { nextPrefixedId, todayISO } from '@/lib/ids';

interface MessagesState {
  messages: SentMessage[];
  templates: MessageTemplate[];
  sendMessage: (input: Omit<SentMessage, 'id' | 'date' | 'status' | 'delivered' | 'pending' | 'failed'> & Partial<SentMessage>) => SentMessage;
}

export const useMessagesStore = create<MessagesState>()(
  persist(
    (set, get) => ({
      messages: [],
      templates: [],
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
          audience: input.audience,
          familyId: input.familyId,
          studentId: input.studentId,
          classNumber: input.classNumber,
          senderId: input.senderId,
          recipientId: input.recipientId,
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
