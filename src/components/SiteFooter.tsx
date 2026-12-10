import Link from 'next/link';

/** The VINC Lab footer, matching vinc-lab.com. Policy pages live on vinc-lab.com. */
const POLICIES: [string, string][] = [
  ['Terms & Conditions', 'terms'], ['Privacy Policy', 'privacy'], ['Refund Policy', 'refund'],
  ['Shipping Policy', 'shipping'], ['Cookie Policy', 'cookies'], ['Disclaimer', 'disclaimer']
];

export default function SiteFooter() {
  return (
    <footer className="sf">
      <div className="sf-in">
        <div className="sf-top">
          <p className="sf-tag">Skills students can hold, show, and build a future on.</p>
          <Link className="sf-cta" href="/contact?topic=school">Book a demo class</Link>
        </div>
        <div className="sf-stripe" aria-hidden="true"><span /><span /><span /><span /></div>
        <div className="sf-cols">
          <div>
            <h2 className="sf-label">Corporate office</h2>
            <address>
              <b>VINC DEEPTECH PVT. LTD.</b><br />
              Unit No. 2201A, 22nd Floor, World Trade Center, Brigade Gateway,<br />
              26/1, Dr. Rajkumar Road, Malleshwaram / Rajajinagar Extension,<br />
              Bengaluru, Karnataka 560055, India
            </address>
          </div>
          <div>
            <h2 className="sf-label">Email</h2>
            <a className="sf-mail" href="mailto:info@vinc-lab.com">info@vinc-lab.com</a>
          </div>
        </div>
        <nav className="sf-links" aria-label="Policies">
          {POLICIES.map(([label, file]) => <a key={file} href={`https://vinc-lab.com/policies/${file}.html`} target="_blank" rel="noopener">{label}</a>)}
        </nav>
        <p className="sf-copy">© {new Date().getFullYear()} VINC DEEPTECH PVT. LTD. All rights reserved.</p>
      </div>
    </footer>
  );
}
