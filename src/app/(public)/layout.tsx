import type { ReactNode } from 'react';
import { AssistantLauncher } from '@/features/assistant/components/assistant-launcher';
import { Footer } from '@/components/layout/footer';
import { Navbar } from '@/components/layout/navbar';

/** Public marketplace shell: shared responsive navbar, main landmark and footer. */
export default function PublicLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <div className="flex min-h-dvh flex-col">
      <Navbar />
      <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
        {children}
      </main>
      <Footer />
      <AssistantLauncher />
    </div>
  );
}
