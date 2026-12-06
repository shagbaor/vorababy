import { Container, SectionHeading } from '@/components/site/ui'

interface TeamMember {
  name: string
  role: string
  background: string
  focus: string[]
}

const teamMembers: TeamMember[] = [
  {
    name: 'Israel-John',
    role: 'Founder & CEO',
    background: 'B.Sc. Accounting (Univ. of Uyo), M.Sc. AI & Tech Management (Nexford Univ.)',
    focus: [
      'Company Vision',
      'Business Strategy',
      'Financial Strategy',
      'Fundraising',
      'Investor Relations',
      'Product Direction',
      'Go-to-Market',
      'Partnerships',
    ],
  },
  {
    name: 'Solomon Nongov',
    role: 'Co-Founder & CTO',
    background: 'Technical Leadership & System Architecture',
    focus: [
      'Tech Strategy',
      'Backend Architecture',
      'System Architecture',
      'Infrastructure',
      'Database Architecture',
      'APIs',
      'Security',
      'Scalability',
    ],
  },
  {
    name: 'Ademujimi Ayomide Samuel',
    role: 'Mobile App Developer',
    background: 'Mobile Development & Customer Experience',
    focus: [
      'Mobile App Development',
      'Customer App Implementation',
      'UI Design',
      'API Integration',
      'Payment Integration',
      'Order Management',
      'Location Features',
    ],
  },
]

export default function Team() {
  return (
    <section id="team" className="bg-white py-20 sm:py-28">
      <Container>
        <div className="vp-reveal">
          <SectionHeading eyebrow="Our team" title="The people building Vorapicks." />
        </div>
        <div className="mt-12 grid gap-4 md:grid-cols-3">
          {teamMembers.map((member, i) => (
            <article key={member.name} className="vp-reveal flex flex-col rounded-lg border border-vp-line bg-vp-cream p-6" style={{ '--vp-delay': `${i * 80}ms` } as React.CSSProperties}>
              <div className="flex items-center gap-4">
                <span className="flex size-14 shrink-0 items-center justify-center rounded-full bg-vp-primary text-xl font-semibold text-vp-accent">
                  {member.name.charAt(0)}
                </span>
                <div className="min-w-0">
                  <h3 className="text-lg font-bold text-vp-ink">{member.name}</h3>
                  <p className="text-sm font-medium text-vp-secondary">{member.role}</p>
                </div>
              </div>
              <p className="mt-4 text-[15px] leading-6 text-vp-muted">{member.background}</p>
              <ul className="mt-5 flex flex-wrap gap-1.5">
                {member.focus.slice(0, 5).map((item) => (
                  <li key={item} className="rounded-full bg-white px-2.5 py-1 text-xs text-vp-ink/75">
                    {item}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </Container>
    </section>
  )
}
