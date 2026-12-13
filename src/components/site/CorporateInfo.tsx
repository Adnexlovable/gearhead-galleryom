import type { ReactNode } from "react";
import { ExternalLink, Mail, MapPin, Phone } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { ADNEX_ECOSYSTEM, ADNEX_LEGAL } from "@/lib/brand";

export function EcosystemLinks({ compact = false }: { compact?: boolean }) {
  return (
    <div className={`adnex-ecosystem-grid${compact ? " is-compact" : ""}`}>
      {ADNEX_ECOSYSTEM.map((entry) => (
        <div className="adnex-ecosystem-item" key={entry.url}>
          <a href={entry.url} target="_blank" rel="noopener noreferrer">
            <span>
              <strong>{entry.name}</strong>
              <small>{entry.detail}</small>
            </span>
            <ExternalLink size={13} aria-hidden="true" />
          </a>
          {"alternateUrl" in entry && (
            <a
              className="adnex-ecosystem-alt"
              href={entry.alternateUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              Also visit adnexpos.shop
            </a>
          )}
        </div>
      ))}
    </div>
  );
}

type DialogKind = "about" | "privacy" | "terms" | "contact";

const dialogTitles: Record<DialogKind, string> = {
  about: "About & Legal Identity",
  privacy: "Privacy Policy",
  terms: "Terms of Service",
  contact: "Contact Support",
};

const dialogDescriptions: Record<DialogKind, string> = {
  about: "The official company behind ADNEX Solution and Gearhead RC Hub.",
  privacy: "How the operating company handles information you choose to share.",
  terms: "The basic terms for using this website and contacting the shop.",
  contact: "Reach the ADNEX Solution business desk directly.",
};

function LegalDetails() {
  return (
    <dl className="adnex-legal-grid">
      <div><dt>Parent legal entity</dt><dd>{ADNEX_LEGAL.legalName}</dd></div>
      <div><dt>Commercial Registration</dt><dd>CR No. {ADNEX_LEGAL.cr}</dd></div>
      <div><dt>Tax Identification Number</dt><dd>{ADNEX_LEGAL.tin}</dd></div>
      <div><dt>MoCIIP License</dt><dd>{ADNEX_LEGAL.mociipLicense}</dd></div>
      <div><dt>Import Code</dt><dd>{ADNEX_LEGAL.importCode}</dd></div>
      <div className="adnex-legal-wide"><dt>Headquarters</dt><dd>{ADNEX_LEGAL.headquarters}</dd></div>
    </dl>
  );
}

function ContactDetails() {
  return (
    <div className="adnex-contact-list">
      <a href="tel:+96898675132"><Phone size={16} aria-hidden="true" /> Official Contact: {ADNEX_LEGAL.officialContact}</a>
      <a href="tel:+96878308991"><Phone size={16} aria-hidden="true" /> Business Desk: {ADNEX_LEGAL.businessDesk}</a>
      {ADNEX_LEGAL.emails.map((email) => (
        <a href={`mailto:${email}`} key={email}><Mail size={16} aria-hidden="true" /> {email}</a>
      ))}
      <p><MapPin size={16} aria-hidden="true" /> {ADNEX_LEGAL.headquarters}</p>
    </div>
  );
}

function DialogBody({ kind }: { kind: DialogKind }) {
  if (kind === "about") {
    return (
      <>
        <p>
          <strong>ADNEX Solution</strong> is the official parent brand, with main portals at{" "}
          <a href="https://adnexsolution.com" target="_blank" rel="noopener noreferrer">adnexsolution.com</a>{" "}
          and <a href="https://adnexsolution.online" target="_blank" rel="noopener noreferrer">adnexsolution.online</a>.
          Gearhead RC Hub is part of the same ADNEX ecosystem.
        </p>
        <LegalDetails />
      </>
    );
  }

  if (kind === "contact") {
    return (
      <>
        <p>For product, order, service, partnership or website support, contact {ADNEX_LEGAL.legalName} through one of these official channels.</p>
        <ContactDetails />
      </>
    );
  }

  if (kind === "privacy") {
    return (
      <div className="adnex-policy-copy">
        <p>{ADNEX_LEGAL.legalName} operates this website and is responsible for the personal information submitted through it.</p>
        <h3>Information we use</h3>
        <p>When you send an enquiry, request a booking or place an order request, we use the contact and request details you provide to respond, arrange the requested service and keep necessary business records.</p>
        <h3>Sharing and security</h3>
        <p>We do not sell your personal information. Information may be processed by the hosting, database, email and messaging providers needed to operate the service. Access to administrative records is restricted to authorised staff.</p>
        <h3>Your requests</h3>
        <p>You may ask to access, correct or delete your information, subject to applicable legal and record-keeping requirements. Use Contact Support below to make a request.</p>
      </div>
    );
  }

  return (
    <div className="adnex-policy-copy">
      <p>These terms apply when using this website, operated by {ADNEX_LEGAL.legalName}.</p>
      <h3>Products and order requests</h3>
      <p>Product photos, specifications and availability may change. Prices and availability are confirmed directly before purchase. Sending a WhatsApp order request is not an online payment or automatic acceptance of an order.</p>
      <h3>Services and track use</h3>
      <p>Visitors must follow staff instructions and safety guidance when using RC vehicles, the track or workshop services. Any specific warranty, return or service terms are confirmed in writing before purchase.</p>
      <h3>Website content</h3>
      <p>Brand names, logos, original text and media belong to their respective owners and may not be reused without permission. These terms are subject to the applicable laws of the Sultanate of Oman.</p>
    </div>
  );
}

export function CorporateDialog({
  kind,
  label,
  className = "adnex-legal-trigger",
}: {
  kind: DialogKind;
  label?: string;
  className?: string;
}) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <button type="button" className={className}>{label ?? dialogTitles[kind]}</button>
      </DialogTrigger>
      <DialogContent className="adnex-dialog max-h-[85vh] w-[calc(100%-2rem)] max-w-2xl overflow-y-auto p-5 sm:p-7">
        <DialogHeader>
          <DialogTitle className="font-display text-xl">{dialogTitles[kind]}</DialogTitle>
          <DialogDescription>{dialogDescriptions[kind]}</DialogDescription>
        </DialogHeader>
        <div className="adnex-dialog-body"><DialogBody kind={kind} /></div>
        {kind !== "contact" && (
          <div className="adnex-dialog-support">
            <span>Questions about this information?</span>
            <a href={`mailto:${ADNEX_LEGAL.emails[1]}`}>contactadnex@gmail.com</a>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

export function CorporateInfoSection({ children }: { children?: ReactNode }) {
  return <>{children}</>;
}
