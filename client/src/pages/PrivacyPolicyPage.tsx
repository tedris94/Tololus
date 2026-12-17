import { LegalDocumentPage } from '../components/LegalDocumentPage';
import {
  privacyCompanionNote,
  privacyContact,
  privacyIntro,
  privacyMeta,
  privacySections,
  privacySummary,
} from '../content/privacyPolicy';

export function PrivacyPolicyPage() {
  return (
    <LegalDocumentPage
      title="Privacy Policy"
      description="How Tololus Global Resources collects, uses, stores and protects personal information on its website, accounts, careers, and support services."
      path="/privacy"
      intro={privacyIntro}
      companionNote={privacyCompanionNote}
      meta={privacyMeta}
      summary={privacySummary}
      summaryDisclaimer="This summary helps you scan key points. It does not replace the complete Privacy Policy below."
      sections={privacySections}
      contact={{
        organisationDisplayName: privacyContact.organisationDisplayName,
        email: privacyContact.privacyEmail,
        phone: privacyContact.phone,
        address: privacyContact.address,
        contactPagePath: privacyContact.contactPagePath,
      }}
      contactHeading="Questions about your information?"
      contactIntro="Contact us if you have a question about this policy or wish to exercise a privacy right. Prefer email for privacy requests so we can keep a clear record; avoid sending unnecessary sensitive attachments through public forms."
      relatedLinks={[{ to: '/terms', label: 'Terms of Use' }]}
      skipTargetId="privacy-policy-content"
      tocAriaLabel="Privacy policy table of contents"
    />
  );
}
