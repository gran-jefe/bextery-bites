import Link from 'next/link';
import Image from 'next/image';

export default function Hero() {
  return (
    <section id="hero" className="bg-brand-cream pt-28 sm:pt-32 pb-12 sm:pb-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
        <div className="lg:col-span-7 space-y-6">
          <p className="text-sm font-semibold text-[#7A5340]">Cake shop in Ibadan. Halal, and led by a dietitian.</p>
          <h1 className="text-4xl sm:text-5xl lg:text-[56px] font-display font-bold text-brand-dark leading-[1.1] tracking-tight text-balance">
            Moist, creamy cakes, baked fresh for the day you need them
          </h1>
          <p className="text-base sm:text-lg text-[#7A5340] font-body max-w-xl leading-relaxed">
            Foil cakes, red velvet, parfaits and low-GI bakes. Choose your date, then pick up or have it delivered in Ibadan.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 pt-1">
            <a
              href="#menu"
              className="inline-flex items-center justify-center min-h-[48px] px-7 bg-brand-red text-white font-body font-semibold rounded-full hover:bg-[#3B2F2E] transition-colors duration-200 text-sm"
            >
              See the menu
            </a>
            <Link
              href="/custom-order"
              className="inline-flex items-center justify-center min-h-[48px] px-7 border border-[#B89B95] text-brand-dark font-body font-semibold rounded-full hover:border-brand-red hover:text-brand-red transition-colors duration-200 text-sm"
            >
              Order a custom cake
            </Link>
          </div>
        </div>

        <div className="lg:col-span-5 flex justify-center">
          <Image
            src="/brand-sticker-round.png"
            alt="Bextery Bites seal, found on every box"
            width={400}
            height={400}
            className="w-56 h-56 sm:w-72 sm:h-72 lg:w-96 lg:h-96 object-contain"
            priority
          />
        </div>
      </div>
    </section>
  );
}
