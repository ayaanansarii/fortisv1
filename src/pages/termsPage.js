import { ROUTES } from '../config/constants.js';
import { createElement } from '../utils/dom.js';

export function renderTermsPage() {
  const element = createElement(
    'article',
    { className: 'editorial-container card stack editorial-prose', dataset: { reveal: 'true' } },
    [
      createElement('div', { className: 'row' }, [
        createElement('h1', { className: 'page-title' }, ['Terms and Conditions']),
        createElement('span', { className: 'badge badge-warning' }, [
          'Owner Review Required Before Public Deployment'
        ])
      ]),
      createElement('p', { className: 'muted' }, [
        'These terms outline the intended scope and limitations of the Fortis application and should be reviewed by the site owner before public deployment.'
      ]),
      createElement('h2', {}, ['1. Purpose of the Tool']),
      createElement('p', {}, [
        'Fortis is an informational and utility web application providing client-side password generation, Diceware passphrase generation, and local password strength analysis.'
      ]),
      createElement('h2', {}, ['2. Acceptable Use']),
      createElement('p', {}, [
        'You agree to use Fortis lawfully and not to attempt denial-of-service attacks, automated scraping, or disruption of hosting infrastructure.'
      ]),
      createElement('h2', {}, ['3. Limitations of Password Strength Estimates']),
      createElement('p', {}, [
        'Strength ratings, entropy figures, and guessing-resistance estimates are educational approximations based on mathematical models and heuristic pattern matching. They do not verify prior breach exposure and do not guarantee protection against compromise.'
      ]),
      createElement('h2', {}, ['4. Availability & No Warranty of Absolute Security']),
      createElement('p', {}, [
        'Fortis is provided on an "as-is" and "as-available" basis without guarantees of uninterrupted availability or absolute security. Users remain responsible for safeguarding their devices, password managers, and multi-factor authentication.'
      ]),
      createElement('h2', {}, ['5. Intellectual Property & Open-Source Attribution']),
      createElement('p', {}, [
        'Passphrase generation bundles the EFF Large Wordlist by the Electronic Frontier Foundation under the Creative Commons Attribution 3.0 Unported (CC BY 3.0) license, and local password analysis utilizes open-source zxcvbn-ts packages under their respective licenses.'
      ]),
      createElement('div', { className: 'row' }, [
        createElement('a', { href: ROUTES.PRIVACY, className: 'btn btn-compact' }, ['Privacy Policy']),
        createElement('a', { href: ROUTES.SECURITY_DISCLOSURE, className: 'btn btn-compact' }, [
          'Vulnerability Disclosure'
        ])
      ])
    ]
  );

  return { element };
}
