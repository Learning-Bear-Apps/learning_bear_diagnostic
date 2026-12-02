import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy | Learning Bear fractions check",
  description: "What the Learning Bear fractions check collects, why, and how to have it deleted.",
};

const CONTACT = "siva@nalavenkata.com";
const UPDATED = "3 December 2026";

function H({ children }: { children: React.ReactNode }) {
  return <h2 className="mt-8 text-lg font-extrabold">{children}</h2>;
}

export default function Privacy() {
  return (
    <main className="mx-auto w-full max-w-md px-5 pt-6 pb-12 text-[15px] leading-relaxed">
      <Link href="/" className="text-sm font-bold text-[var(--lb-teal-dark)]">← Back to the check</Link>
      <h1 className="mt-4 text-2xl font-extrabold">Privacy</h1>
      <p className="mt-1 text-sm text-[var(--lb-muted)]">Last updated {UPDATED}</p>

      <p className="mt-4">
        This page covers the Learning Bear fractions check at fractions.learningbear.app. We collect as little as we
        can, we never ask for your child&apos;s name, and we never sell your data.
      </p>

      <H>What we collect</H>
      <ul className="mt-2 list-disc space-y-2 pl-5">
        <li>
          <strong>While your child takes the check:</strong> the class you pick (6 or 7), the answer chosen for each
          question, how long each answer took, and the result. This is tied to a random ID for this browser tab, not
          to a name, phone number or account.
        </li>
        <li>
          <strong>If you join the early list:</strong> the WhatsApp number or email you type, your consent, the class,
          the gaps the check found, and the price you were shown.
        </li>
        <li>
          <strong>Basic technical data:</strong> like any website, our hosting provider sees your IP address and
          browser type to deliver the page.
        </li>
      </ul>

      <H>Why we collect it</H>
      <ul className="mt-2 list-disc space-y-2 pl-5">
        <li>To show you your child&apos;s report.</li>
        <li>To learn which fraction ideas children find hard, and how many parents want help with them, so we know
          whether to build the full program.</li>
        <li>If you join the early list: to contact you about the fractions program, and nothing else.</li>
      </ul>

      <H>Meta (Facebook and Instagram)</H>
      <p className="mt-2">
        This site uses the Meta Pixel. It tells Meta when someone opens the page, starts the check, taps the price
        button or joins the early list, so we can measure our ads and show them to similar parents. We do not send
        Meta your phone number, email, your child&apos;s answers or the report. Meta&apos;s own use of this data is
        covered by <a className="underline" href="https://www.facebook.com/privacy/policy/" target="_blank" rel="noreferrer">Meta&apos;s privacy policy</a>,
        and you can control ad tracking in your Facebook or Instagram ad settings.
      </p>

      <H>Who stores it</H>
      <p className="mt-2">
        The site is hosted on Vercel and the data is stored in a Neon Postgres database in the EU (Frankfurt). Only the
        Learning Bear team can access it. We don&apos;t share it with anyone else except Meta as described above.
      </p>

      <H>How long we keep it</H>
      <p className="mt-2">
        Early-list contact details are kept until the program opens and we have contacted you, and no longer than 12
        months. Check answers are kept for up to 12 months to improve the check, and are never linked to a name.
      </p>

      <H>Children</H>
      <p className="mt-2">
        The check is meant to be taken by a child with a parent nearby. We ask the parent, not the child, for contact
        details, and only a parent or guardian may join the early list.
      </p>

      <H>Your choices</H>
      <p className="mt-2">
        You can ask us to show you, correct or delete your data, or stop contacting you, at any time. Email{" "}
        <a className="font-semibold underline" href={`mailto:${CONTACT}`}>{CONTACT}</a> with the WhatsApp number or
        email you used, and we&apos;ll act on it within 7 days. You can also just reply &quot;stop&quot; to any message
        from us.
      </p>

      <H>Contact</H>
      <p className="mt-2">
        Learning Bear, Plot No 1/C, Sy No 83/1, Raidurgam, Knowledge City Rd, Panmaktha, Hyderabad, Serilingampalle (M), Telangana 500032, India. Questions or complaints about your data:{" "}
        <a className="font-semibold underline" href={`mailto:${CONTACT}`}>{CONTACT}</a>.
      </p>
    </main>
  );
}
