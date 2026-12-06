import { ButtonLink, Container, Heading, Ornament } from "@/components/ui";
import { DICTS } from "@/lib/i18n";
import { LangLayout, layoutMetadata } from "@/lib/pages";

export const generateMetadata = () => layoutMetadata("nl");

// One 404 page serves the whole site; it is in Dutch, with the way back in both languages.
export default function NotFound() {
  const nl = DICTS.nl;
  const en = DICTS.en;
  return (
    <LangLayout lang="nl">
      <Container className="pt-24 md:pt-32 text-center">
        <Ornament />
        <Heading as="h1" className="mt-8">
          {nl.notFoundTitle}
        </Heading>
        <p className="mt-5 text-lg text-muted">{nl.notFoundText}</p>
        <p className="mt-2 text-muted" lang="en">
          {en.notFoundTitle}. {en.notFoundText}
        </p>
        <div className="mt-10 flex flex-wrap justify-center gap-3">
          <ButtonLink href="/">{nl.backHome}</ButtonLink>
          <ButtonLink href="/en" variant="secondary" lang="en">
            {en.backHome}
          </ButtonLink>
        </div>
      </Container>
    </LangLayout>
  );
}
