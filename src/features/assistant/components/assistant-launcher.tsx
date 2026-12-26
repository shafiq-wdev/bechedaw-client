'use client';

import { useState } from 'react';
import { Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { AssistantChat } from './assistant-chat';

/**
 * Floating entry point for Bechedaw Assistant, available from every public
 * page. The chat mounts lazily only when the dialog opens.
 */
export function AssistantLauncher() {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          type="button"
          aria-label="Open Bechedaw Assistant"
          className="fixed right-4 bottom-4 z-40 rounded-full px-4 shadow-lift sm:right-6 sm:bottom-6"
        >
          <Sparkles aria-hidden="true" />
          <span className="hidden sm:inline">Ask Assistant</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[calc(100dvh-2rem)] gap-0 overflow-hidden p-0 sm:max-w-2xl sm:p-0">
        <DialogHeader className="sr-only">
          <DialogTitle>Bechedaw Assistant</DialogTitle>
          <DialogDescription>
            Ask about live Bechedaw listings, prices, conditions and buying or selling.
          </DialogDescription>
        </DialogHeader>
        {open ? (
          <AssistantChat
            variant="panel"
            className="h-[min(80dvh,700px)] rounded-none border-0 shadow-none"
          />
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
