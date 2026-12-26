import type { Metadata } from 'next';
import { PageHero } from '@/components/shared/page-hero';
import { AssistantChat } from '@/features/assistant/components/assistant-chat';

export const metadata: Metadata = {
  title: 'Bechedaw Assistant',
  description:
    'Ask Bechedaw Assistant to find real marketplace listings by budget, category, condition and location, or get help buying and selling on Bechedaw.com.',
};

export default function AssistantPage() {
  return (
    <>
      <PageHero
        eyebrow="Bechedaw Assistant"
        title="Ask for what you need. We'll match it to real listings."
        description="Tell the assistant your budget, category and location. It searches live, approved Bechedaw listings and only recommends items that are actually available right now."
      />

      <section aria-label="Chat with Bechedaw Assistant" className="section-y">
        <div className="page-container">
          <AssistantChat variant="page" className="mx-auto max-w-4xl" />
        </div>
      </section>
    </>
  );
}
