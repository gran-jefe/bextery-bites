import type { Metadata } from 'next'
import Footer from '@/components/sections/Footer'
import { CustomOrderForm } from '@/components/CustomOrderForm'

export const metadata: Metadata = {
  title: 'Order a custom cake',
  description:
    'Order a custom birthday, wedding or celebration cake in Ibadan. Tell us the date, size, flavour and message, and we will confirm the price on WhatsApp.',
  alternates: { canonical: '/custom-order' },
}

export default function CustomOrderPage() {
  return (
    <>
      <div className="pt-20" />
      <main className="flex-1 py-10 sm:py-14">
        <CustomOrderForm />
      </main>
      <Footer />
    </>
  )
}
