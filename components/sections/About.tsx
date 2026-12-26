export default function About() {
  return (
    <section id="about" className="py-16 sm:py-20 px-4 sm:px-6 lg:px-8 bg-brand-dark text-brand-cream">
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
        <div className="lg:col-span-5">
          <h2 className="text-3xl sm:text-4xl font-display font-bold text-white leading-tight text-balance">
            It started in a student hostel, with a hand mixer and one oven
          </h2>
        </div>
        <div className="lg:col-span-7 space-y-8">
          <div className="space-y-4 font-body text-base leading-relaxed max-w-2xl">
            <p>
              I studied Human Nutrition and Dietetics, then spent a year on hospital wards. I kept meeting people with
              diabetes or high blood pressure who had been left out of every celebration cake.
            </p>
            <p>
              Bextery Bites is my answer: treats that taste like treats, and healthier bakes that don&apos;t taste like
              cardboard. We have baked for students, families and offices across Ibadan ever since.
            </p>
          </div>
          <dl className="grid grid-cols-1 sm:grid-cols-3 gap-6 border-t border-brand-rose/40 pt-6 text-sm">
            <div>
              <dt className="font-semibold text-white">What we leave out</dt>
              <dd className="mt-1 text-brand-rose leading-relaxed">No potassium bromate and no industrial saccharin.</dd>
            </div>
            <div>
              <dt className="font-semibold text-white">Halal</dt>
              <dd className="mt-1 text-brand-rose leading-relaxed">Every ingredient we bake with is halal.</dd>
            </div>
            <div>
              <dt className="font-semibold text-white">Less waste</dt>
              <dd className="mt-1 text-brand-rose leading-relaxed">Cake offcuts go into our Greek yogurt parfaits.</dd>
            </div>
          </dl>
        </div>
      </div>
    </section>
  );
}
