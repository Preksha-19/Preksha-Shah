import React, { useState } from 'react';
import { Check, Loader2 } from 'lucide-react';
import { useCatalogue } from '../context/CatalogueContext';

const DEFAULT_FORMSPREE_ENDPOINT = 'https://formspree.io/f/mrpkoaap';
const RAW_FORMSPREE =
  (import.meta.env.VITE_FORMSPREE_ENDPOINT as string | undefined)?.trim() ||
  DEFAULT_FORMSPREE_ENDPOINT;

function getFormspreeEndpoint(value: string): string {
  if (!value) return '';
  if (/^https?:\/\//i.test(value)) return value;
  return `https://formspree.io/f/${value}`;
}

export const Footer: React.FC = () => {
  const { activeBrands, navigate } = useCatalogue();
  const [email, setEmail] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');

  const formspreeEndpoint = getFormspreeEndpoint(RAW_FORMSPREE);

  const handleSubscribe = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmedEmail = email.trim();
    if (!trimmedEmail || status === 'submitting') return;

    if (!formspreeEndpoint) {
      setStatus('error');
      setErrorMessage('Form endpoint is not configured yet. Please add VITE_FORMSPREE_ENDPOINT.');
      return;
    }

    setStatus('submitting');
    setErrorMessage('');

    try {
      const response = await fetch(formspreeEndpoint, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: trimmedEmail,
          _subject: 'New MAISON ÉDIT Beauty Dispatch Subscriber',
          _gotcha: honeypot,
        }),
      });

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        const apiError =
          data && Array.isArray(data.errors) && data.errors.length > 0
            ? data.errors.map((err: { message?: string }) => err.message).filter(Boolean).join(', ')
            : 'Unable to subscribe right now. Please try again.';
        setStatus('error');
        setErrorMessage(apiError);
        return;
      }

      setStatus('success');
      setEmail('');
      setHoneypot('');
    } catch {
      setStatus('error');
      setErrorMessage('Network error. Please check your connection and try again.');
    }
  };

  return (
    <footer className="bg-[#051229] text-[#D7E5F5] mt-20 border-t border-[#60A5FA]/25">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-14 py-16 sm:py-20">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 lg:gap-12 pb-14 border-b border-[#60A5FA]/10">
          {/* Brand Editorial Column */}
          <div className="md:col-span-4 space-y-4">
            <span className="font-editorial text-2xl font-medium tracking-[0.22em] block text-[#D7E5F5]">
              MAISON ÉDIT
            </span>
            <p className="text-sm text-[#BDD4EE]/70 leading-relaxed max-w-sm">
              An independent luxury beauty catalogue curating iconic makeup formulations across
              seven international houses. Verified shades, textures, and India retail guidance in INR.
            </p>
          </div>

          {/* Categories */}
          <div className="md:col-span-2 space-y-3">
            <h4 className="text-[11px] tracking-[0.14em] font-medium text-[#60A5FA]">
              Categories
            </h4>
            <ul className="space-y-2.5 text-sm text-[#BDD4EE]/80">
              {(['Face', 'Eyes', 'Lips', 'Cheeks'] as const).map((cat) => (
                <li key={cat}>
                  <button
                    type="button"
                    onClick={() => navigate({ view: 'shop', category: cat })}
                    className="hover:text-[#E6F0FD] transition-colors"
                  >
                    {cat} Makeup
                  </button>
                </li>
              ))}
              <li>
                <button
                  type="button"
                  onClick={() => navigate({ view: 'collections' })}
                  className="hover:text-[#E6F0FD] transition-colors"
                >
                  Curated Edits
                </button>
              </li>
            </ul>
          </div>

          {/* Houses */}
          <div className="md:col-span-3 space-y-3">
            <h4 className="text-[11px] tracking-[0.14em] font-medium text-[#60A5FA]">
              Luxury Houses
            </h4>
            <ul className="grid grid-cols-1 gap-2.5 text-sm text-[#BDD4EE]/80">
              {activeBrands.map((brand) => (
                <li key={brand.id}>
                  <button
                    type="button"
                    onClick={() => navigate({ view: 'brand', slug: brand.slug })}
                    className="hover:text-[#E6F0FD] transition-colors"
                  >
                    {brand.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Newsletter */}
          <div className="md:col-span-3 space-y-3">
            <h4 className="text-[11px] tracking-[0.14em] font-medium text-[#60A5FA]">
              The Beauty Dispatch
            </h4>
            <p className="text-xs text-[#BDD4EE]/65 leading-relaxed">
              Receive seasonal shade archives, new launch additions, and curated edits.
            </p>
            {status === 'success' ? (
              <div
                className="flex items-center gap-2 text-xs text-[#BDD4EE] py-2"
                role="status"
                aria-live="polite"
              >
                <Check className="w-4 h-4 text-[#60A5FA] shrink-0" />
                <span>Subscribed to seasonal beauty dispatches.</span>
              </div>
            ) : (
              <div className="space-y-2">
                <form
                  onSubmit={handleSubscribe}
                  action={formspreeEndpoint || undefined}
                  method="POST"
                  className="flex border border-[#60A5FA]/35 focus-within:border-[#60A5FA] transition-colors"
                >
                  <input
                    type="text"
                    name="_gotcha"
                    value={honeypot}
                    onChange={(e) => setHoneypot(e.target.value)}
                    tabIndex={-1}
                    autoComplete="off"
                    aria-hidden="true"
                    className="hidden"
                  />
                  <input
                    type="email"
                    name="email"
                    required
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (status === 'error') {
                        setStatus('idle');
                        setErrorMessage('');
                      }
                    }}
                    disabled={status === 'submitting'}
                    placeholder="Email address"
                    aria-label="Email address for beauty dispatch"
                    className="w-full bg-transparent px-3.5 py-2.5 text-xs text-[#E6F0FD] placeholder:text-[#E6F0FD]/40 focus:outline-none disabled:opacity-60"
                  />
                  <button
                    type="submit"
                    disabled={status === 'submitting'}
                    className="px-5 py-2.5 bg-[#60A5FA] text-[#051229] text-xs tracking-[0.08em] font-medium hover:bg-[#BDD4EE] transition-colors whitespace-nowrap shrink-0 disabled:opacity-70 inline-flex items-center gap-1.5"
                  >
                    {status === 'submitting' ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span>Joining</span>
                      </>
                    ) : (
                      <span>Join</span>
                    )}
                  </button>
                </form>
                {status === 'error' && errorMessage && (
                  <p className="text-[11px] text-[#93C5FD] leading-snug" role="alert">
                    {errorMessage}
                  </p>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#BDD4EE]/50">
          <p>
            © {new Date().getFullYear()} MAISON ÉDIT. Independent multi-brand discovery platform.
            All brand trademarks belong to their respective houses.
          </p>
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={() => navigate({ view: 'shop' })}
              className="hover:text-[#BDD4EE] transition-colors"
            >
              Full Index
            </button>
            <button
              type="button"
              onClick={() => navigate({ view: 'admin' })}
              className="hover:text-[#BDD4EE] transition-colors"
            >
              Atelier Admin
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
