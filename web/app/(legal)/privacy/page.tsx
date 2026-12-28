import type { Metadata } from 'next';
import Link from 'next/link';
import { LegalPage } from '@/components/legal-page';
import { createPageMetadata, describePage } from '@/lib/metadata';

export const metadata: Metadata = createPageMetadata({
  title: 'Privacy Policy',
  description: describePage('Privacy Policy covering local credentials, external connections, and investigation data in reckon.'),
  path: '/privacy',
});

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy Policy"
      effective="December 28, 2026"
      intro={
        <>
          reckon is an independent, personal open-source project that runs in a
          workspace on your own computer. It does <strong>not</strong> collect,
          transmit, or store personal data on any server operated by the
          maintainer.
        </>
      }
    >
      <section>
        <h2>1. No maintainer data collection</h2>
        <p>
          The maintainer operates <strong>no reckon backend service</strong> and
          receives <strong>no investigation data</strong> from your use of the
          workspace. The project includes no analytics, telemetry, tracking, or
          advertising.
        </p>
      </section>

      <section>
        <h2>2. Credentials and local storage</h2>
        <p>
          Credentials and tool profiles are stored on your device, in one
          file and configuration folder per connection under{' '}
          <code>~/.reckon</code>, outside the cloned workspace.
          You are responsible for protecting those files, using read-only
          credentials wherever you can, and keeping them out of version control.
        </p>
        <p>
          If you set up the optional 1Password storage, the credentials you save
          or link through it are kept in a vault in your own 1Password account,
          and the local files hold references to them. reckon reads them with the
          1Password CLI when a tool needs them. The access tokens for that vault
          stay in your operating system&apos;s credential store. 1Password&apos;s
          own terms and privacy policy apply to what you store there.
        </p>
      </section>

      <section>
        <h2>3. External connections</h2>
        <p>
          The tools wired into reckon connect directly from your computer to
          the services you configure, including observability, CI/CD,
          infrastructure, source-control, queue, cache, and database systems.
          Those connections are between you and the relevant provider. The
          maintainer cannot observe them.
        </p>
      </section>

      <section>
        <h2>4. Investigation data</h2>
        <p>
          Command output, evidence, and RCA reports remain in your terminal or
          in files you create locally, including the workspace&apos;s{' '}
          <code>incidents/</code> directory. reckon does not upload that content
          to the maintainer.
        </p>
      </section>

      <section>
        <h2>5. Third-party tools</h2>
        <p>
          reckon installs or invokes independent command-line tools. Each tool
          and connected service has its own privacy terms and data-handling
          behavior. Review those terms before connecting production systems.
        </p>
      </section>

      <section>
        <h2>6. Changes to this policy</h2>
        <p>Changes will be posted on this page with an updated effective date.</p>
      </section>

      <section>
        <h2>7. Contact</h2>
        <p>
          Questions about this policy can be sent to{' '}
          <a href="mailto:developer.piyushgambhir@gmail.com">
            developer.piyushgambhir@gmail.com
          </a>
          , or through the <Link href="/contact">contact page</Link>.
        </p>
      </section>
    </LegalPage>
  );
}
