import type { Metadata } from 'next'
import SiteShell from '@/components/site/site-shell'
import StepsList from '@/components/site/steps-list'
import { PageHero, Rewards } from '@/components/site/sections'
import { Container, SectionHeading } from '@/components/site/ui'
import { REWARDS, SITE, naira, PHOTOS } from '@/lib/site/content'

const { qualifyingOrders: N, rewardOrder: R, windowDays: D, minSubtotal: MIN, maxReward: MAX, validDays: V } = REWARDS

export const metadata: Metadata = {
  title: 'Rewards: we reward you with food, not points',
  description: `Complete ${N} orders of ${naira(MIN)} or more within ${D} days and get one item worth up to ${naira(MAX)} free on your ${R}th Vorapicks order. A recurring reward, not a one-off.`,
  alternates: { canonical: '/rewards' },
}

const STEPS = [
  { title: 'Order as usual', text: `Every completed order with a subtotal of ${naira(MIN)} or more counts towards your reward.` },
  { title: `Complete ${N} orders`, text: `Reach ${N} qualifying orders within your ${D}-day reward campaign.` },
  { title: 'Get an item free', text: `Your ${R}th order, of ${naira(MIN)} or more, includes one item worth up to ${naira(MAX)} free. You pay for the rest of the order and the delivery and service fees.` },
]

export default function RewardsPage() {
  return (
    <SiteShell>
      <PageHero
        photo={PHOTOS.jollofRice}
        eyebrow="Vorapicks Rewards"
        title="We Reward You With Food, Not Points."
        text="No points to count and nothing to convert. Order what you love, and we say thank you with a meal."
      />
      <Rewards withLink={false} />
      <section className="bg-vp-cream py-20 sm:py-28">
        <Container>
          <div className="vp-reveal">
            <SectionHeading eyebrow="How it works" title="Three steps to a free item, again and again." />
          </div>
          <div className="mt-12">
            <StepsList steps={STEPS} />
          </div>
        </Container>
      </section>

      <section id="terms" className="bg-white py-20 sm:py-28">
        <Container className="max-w-3xl">
          <h2 className="text-3xl font-bold text-vp-ink">Rewards programme terms and conditions</h2>
          <ol className="mt-8 list-decimal space-y-4 pl-6 text-[15px] leading-7 text-vp-muted marker:font-semibold marker:text-vp-ink">
            <li>The Vorapicks Rewards programme is run by {SITE.legalName} and is open to customers with a Vorapicks account in Nigeria, in areas where Vorapicks operates.</li>
            <li>
              Each reward campaign lasts {D} days. A campaign starts with your first qualifying order and ends {D} days later or when you receive your reward,
              whichever comes first.
            </li>
            <li>
              A qualifying order is an order with a subtotal of at least {naira(MIN)}. The subtotal is the price of the items after any promo discount; it does
              not include delivery or service fees. The order must be paid for, delivered and completed, and not cancelled or refunded.
            </li>
            <li>Only one qualifying order per customer per day counts towards a campaign.</li>
            <li>
              When you complete {N} qualifying orders within one campaign, you earn a reward: one item free, worth up to {naira(MAX)}, on an order with a
              subtotal of at least {naira(MIN)}. If the item costs more, you pay the difference. The rest of the order, delivery fees and service fees
              remain payable on the reward order. The reward order does not count towards a new campaign.
            </li>
            <li>The reward must be used within {V} days of earning it. It cannot be exchanged for cash, transferred to another person, or combined with other offers unless the app says so.</li>
            <li>
              The programme is recurring. After you receive a reward, or when a campaign ends without one, your progress resets and a new campaign starts with
              your next qualifying order.
            </li>
            <li>If an order that counted towards a campaign is later cancelled or refunded, it no longer counts, and a reward already given may be reversed.</li>
            <li>We may withhold rewards and suspend accounts involved in fraud or misuse, including multiple accounts or fake orders.</li>
            <li>
              We may change or end the programme. Changes will be posted on this page and in the app, and will not affect rewards you have already earned.
            </li>
          </ol>
          <p className="mt-8 text-sm text-vp-muted">
            Questions? Email <a className="text-vp-secondary underline" href={`mailto:${SITE.email}`}>{SITE.email}</a>.
          </p>
        </Container>
      </section>
    </SiteShell>
  )
}
