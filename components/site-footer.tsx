"use client";

import { Adire, Logo } from "@/components/brand";
import { useStrings } from "@/components/locale";

const LINK =
  "font-semibold text-flag underline underline-offset-4 hover:text-forest";

export function SiteFooter() {
  const { footer } = useStrings();
  return (
    <footer>
      <Adire className="h-12 text-flag" />
      <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-3 px-5 py-8 text-sm text-soft @2xl:px-8 @7xl:px-12">
        <Logo className="text-2xl" />
        <p>{footer.note}</p>
        <p>
          <Credit text={footer.credit} />
        </p>
      </div>
    </footer>
  );
}

/** Links open a new tab, so the translator stays in the frame. */
export function EmbedFooter() {
  const { footer } = useStrings();
  return (
    <footer className="border-t border-line px-5 py-5 text-sm text-soft @2xl:px-8 @7xl:px-12">
      <Credit text={footer.embedCredit} newTab />{" "}
      <a
        href="https://pigin.ca"
        target="_blank"
        rel="noreferrer"
        className={LINK}
      >
        {footer.openSite}
      </a>
    </footer>
  );
}

/** The sentence, with the company's link where it says {company}. */
function Credit({ text, newTab = false }: { text: string; newTab?: boolean }) {
  const [before, after] = text.split("{company}");
  return (
    <>
      {before}
      <a
        href="https://crustaceansoftware.ca"
        {...(newTab ? { target: "_blank", rel: "noreferrer" } : {})}
        className={LINK}
      >
        Crustacean Software
      </a>
      {after}
    </>
  );
}
