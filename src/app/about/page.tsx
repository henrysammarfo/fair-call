import type { Metadata } from 'next';
import { SiteHeader, SiteFooter } from '@/components/site/SiteChrome';
import { PageHero } from '@/components/site/PageHero';
import { BuiltOn, FinalCta } from '@/components/site/sections';
import { AboutBody } from './body';

export const metadata: Metadata = { title: 'About · Fair Call', description: 'Why Fair Call exists, who builds it, and where it runs today.' };

export default function About() {
  return (
    <div className="min-h-dvh">
      <SiteHeader />
      <main>
        <PageHero eyebrow="About" title={<>Markets fail at the end. <span className="text-muted">We started there.</span></>}
          sub="Most prediction markets are easy to join and hard to trust when they close. A vague rule or a single person deciding the result can wipe out everyone who called it right. Fair Call is built around the moment of the verdict." />
        <AboutBody />
        <BuiltOn />
        <FinalCta href="/login" />
      </main>
      <SiteFooter />
    </div>
  );
}
