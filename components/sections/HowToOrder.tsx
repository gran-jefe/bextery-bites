import Link from 'next/link';
import { CalendarDays, Landmark, PackageCheck } from 'lucide-react';

const steps = [
  {
    icon: CalendarDays,
    title: 'Choose your bakes and date',
    description: 'Add what you like to your basket, then pick the day and time you need it.',
  },
  {
    icon: Landmark,
    title: 'Pay by bank transfer',
    description: 'Send the total to our account at checkout and upload your receipt.',
  },
  {
    icon: PackageCheck,
    title: 'Pick up or get it delivered',
    description: 'We confirm your payment, bake for your date, and you follow it with your order code.',
  },
];

export default function HowToOrder() {
  return (
    <section id="order" className="py-16 sm:py-20 px-4 sm:px-6 lg:px-8 bg-brand-red text-white">
      <div className="max-w-7xl mx-auto">
        <h2 className="text-3xl sm:text-4xl font-display font-bold mb-10">How to order</h2>
        <ol className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-12">
          {steps.map((step) => {
            const Icon = step.icon;
            return (
              <li key={step.title} className="border-t border-white/40 pt-5">
                <Icon className="w-7 h-7 mb-4" aria-hidden="true" />
                <h3 className="text-xl font-display font-bold mb-2">{step.title}</h3>
                <p className="font-body text-sm sm:text-base leading-relaxed">{step.description}</p>
              </li>
            );
          })}
        </ol>
        <p className="mt-10 font-body text-sm sm:text-base">
          Need a birthday, wedding or tiered cake?{' '}
          <Link href="/custom-order" className="inline-flex items-center min-h-[44px] font-semibold underline underline-offset-4 hover:no-underline">
            Order a custom cake
          </Link>
        </p>
      </div>
    </section>
  );
}
