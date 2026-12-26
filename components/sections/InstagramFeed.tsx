const channels = [
  { name: 'Instagram', handle: '@_bexterybites', href: 'https://instagram.com/_bexterybites' },
  { name: 'TikTok', handle: '@bextery.bites', href: 'https://www.tiktok.com/@bextery.bites' },
  { name: 'X', handle: '@bextery_bites', href: 'https://x.com/bextery_bites' },
];

export default function InstagramFeed() {
  return (
    <section id="instagram" className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8 bg-white">
      <div className="max-w-7xl mx-auto flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div>
          <h2 className="text-2xl sm:text-3xl font-display font-bold text-brand-dark">See what&apos;s fresh from the oven</h2>
          <p className="mt-1 text-sm text-[#7A5340] font-body">We post new bakes and cakes in progress here.</p>
        </div>
        <ul className="flex flex-wrap gap-3">
          {channels.map((c) => (
            <li key={c.name}>
              <a
                href={c.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center min-h-[44px] px-5 rounded-full border border-[#B89B95] text-sm font-semibold text-brand-dark hover:border-brand-red hover:text-brand-red transition-colors duration-200"
              >
                {c.name}
                <span className="ml-2 font-normal">{c.handle}</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
