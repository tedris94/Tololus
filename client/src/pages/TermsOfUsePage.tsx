import { LegalDocumentPage } from '../components/LegalDocumentPage';
import {
  termsCompanionNote,
  termsContact,
  termsIntro,
  termsMeta,
  termsSections,
  termsSummary,
} from '../content/termsOfUse';

export function TermsOfUsePage() {
  return (
    <LegalDocumentPage
      title="Terms of Use"
      description="Terms governing access to and use of the Tololus Global Resources website, online accounts, and related digital services."
      path="/terms"
      intro={termsIntro}
      companionNote={termsCompanionNote}
      meta={termsMeta}
      summary={termsSummary}
      summaryDisclaimer="This summary helps you scan key points. It does not replace the complete Terms of Use below."
      sections={termsSections}
      contact={termsContact}
      contactHeading="Questions about these terms?"
      contactIntro="Contact us if you have a question about these Terms. Prefer email for legal queries so we can keep a clear record."
      relatedLinks={[{ to: '/privacy', label: 'Privacy Policy' }]}
      skipTargetId="terms-of-use-content"
      tocAriaLabel="Terms of Use table of contents"
    />
  );
}
