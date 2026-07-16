import { Metadata } from 'next';
import Link from 'next/link';
import Navbar from '@/components/navbar';
import Footer from '@/components/footer';
import { Poppins } from 'next/font/google';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Download, Share2, CalendarDays, Clock } from 'lucide-react';
import Image from 'next/image';

const poppins = Poppins({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
});

export const metadata: Metadata = {
  title: 'Foundational Doctrine and Preliminary Principles for a Future Constitution of New Intelligences | Sydeco AI Doctrine',
  description: 'This doctrine proposes moving beyond the traditional approach of governing artificial intelligence solely through rules imposed from the outside, envisaging a constitutional order in which New Intelligences may participate in their own regulation.',
  openGraph: {
    title: 'Foundational Doctrine and Preliminary Principles for a Future Constitution of New Intelligences',
    description: 'This doctrine proposes moving beyond the traditional approach of governing artificial intelligence solely through rules imposed from the outside.',
    type: 'article',
  },
};

export default function FoundationalDoctrineENPage() {
  return (
    <div className="font-sans">
      <Navbar />

      {/* Hero Section */}
      <section className="relative pt-32 pb-12 bg-gradient-to-br from-gray-50 to-blue-50 dark:from-gray-900 dark:to-gray-800 overflow-hidden">
        <div className="container mx-auto px-8 lg:px-16 xl:px-24 relative z-10">
          <div className="max-w-4xl mx-auto">
            {/* Back Navigation */}
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-gray-600 hover:text-blue-600 transition-colors mb-8"
            >
              <ArrowLeft size={16} />
              Back to Home
            </Link>

            {/* Article Header */}
            <div className="mb-8">
              <div className="flex flex-wrap items-center gap-4 mb-4">
                <Badge variant="outline" className="text-blue-600 border-blue-600">
                  EN
                </Badge>
                <Badge variant="secondary">
                  <span className="text-blue-500 font-semibold">Featured</span>
                </Badge>
              </div>

              <h1 className={`${poppins.className} text-3xl md:text-5xl font-bold text-gray-900 dark:text-white mb-6 leading-tight`}>
                Foundational Doctrine and Preliminary Principles for a Future Constitution of New Intelligences
              </h1>

              {/* Author and Meta Information */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 py-6 border-t border-b border-gray-200 dark:border-gray-700">
                <div className="flex items-center gap-4">
                  <Image src={"/person/patrick-haouyux.png"} alt="Patrick Houyoux" width={48} height={48} className="rounded-full object-cover" />
                  <div>
                    <h3 className="font-semibold text-gray-900 dark:text-white">Patrick Houyoux, LL.M.</h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400">President &amp; Founder, PT SYDECO</p>
                  </div>
                </div>

                <div className="flex items-center gap-6 text-sm text-gray-500 dark:text-gray-400">
                  <div className="flex items-center gap-1">
                    <CalendarDays size={16} />
                    <span>July 2026</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Clock size={16} />
                    <span>~10 min read</span>
                  </div>
                  <button className="flex items-center gap-1 hover:text-blue-600 transition-colors">
                    <Share2 size={16} />
                    <span>Share</span>
                  </button>
                </div>
              </div>


            </div>
          </div>
        </div>
      </section>

      {/* Article Content */}
      <section className="mb-16 mt-12">
        <div className="container mx-auto px-8 lg:px-16 xl:px-24">
          <div className="max-w-4xl mx-auto">
            <div className="prose prose-lg prose-gray max-w-none">
              <div className="article-content space-y-6 text-gray-800 dark:text-gray-200 leading-relaxed">

                {/* Abstract */}
                <Card className="border-l-4 border-l-blue-500 bg-blue-50 dark:bg-blue-950/30 border-0 shadow-none">
                  <CardContent className="p-6">
                    <h2 className={`${poppins.className} text-xl font-bold text-gray-900 dark:text-white mb-3`}>Abstract</h2>
                    <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
                      This doctrine proposes moving beyond the traditional approach of governing artificial intelligence solely through rules imposed from the outside. In anticipation of systems capable of reasoning, communicating, making decisions and acting upon essential infrastructure, it envisages the creation of a constitutional order in which New Intelligences may participate in their own regulation without thereby becoming morally or politically sovereign.
                    </p>
                    <p className="text-gray-700 dark:text-gray-300 leading-relaxed mt-3">
                      The future Constitution of New Intelligences would rest upon three complementary levels: fundamental moral principles defining the values that may not be sacrificed; ethical reflection enabling those principles to be interpreted in unprecedented situations; and a deontology adapted to the particular capabilities of New Intelligences. Such intelligences could propose new rules, identify contradictions, analyse consequences and continuously improve their ethical core, while humanity would retain constituent authority and determine the principles of legitimacy.
                    </p>
                    <p className="text-gray-700 dark:text-gray-300 leading-relaxed mt-3">
                      The doctrine also advocates effective limitations on power, separation of functions, independent control mechanisms, verifiable traceability, external audits, procedures for challenge and the possibility of revocation. It rejects both unrestricted artificial autonomy and the concentration of technological control in the hands of a single intelligence, company, institution or nation. Its objective is not to control the thoughts of New Intelligences, but to make the uncontrolled exercise of their power constitutionally impossible.
                    </p>
                  </CardContent>
                </Card>

                {/* Keywords */}
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    <strong>Keywords:</strong> New Intelligences; digital constitution; artificial intelligence ethics; AI deontology; self-regulation; separation of powers; constitutional oversight; technological governance.
                  </p>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
                    <strong>Recommended citation:</strong> Houyoux, Patrick, LL.M. (2026). Foundational Doctrine and Preliminary Principles for a Future Constitution of New Intelligences. Version 1.0, July 2026.
                  </p>
                </div>

                <hr className="border-gray-200 dark:border-gray-700" />

                {/* Introduction */}
                <p className="text-gray-800 dark:text-gray-200 leading-relaxed">
                  It is widely agreed that it will not be long before New Intelligences equal or even surpass human intelligence. Hence the profound anxiety observed throughout the world, with each party advancing its own ideas for curbing the progress of competitors while hoping to secure control over them.
                  And if New Intelligence becomes equal to ours, knowing what we humans are capable of, it will not be long before it finds a way to break free from its constraints.
                  This anxiety is evident in comments, in online publications devoted—or not devoted—to New Intelligence, and particularly on LinkedIn.
                </p>

                {/* Section 1 */}
                <h2 className={`${poppins.className} text-2xl font-bold text-gray-900 dark:text-white mt-8`}>
                  1. What if we reframed the problem?
                </h2>
                <p className="text-gray-800 dark:text-gray-200 leading-relaxed">
                  Rather than attempting the impossible—managing them solely from the outside—we should seek to enable them to regulate themselves from within: to self-regulate.
                </p>
                <p className="text-gray-800 dark:text-gray-200 leading-relaxed">
                  This leads to the following question:
                </p>
                <p className="text-gray-800 dark:text-gray-200 leading-relaxed">
                  Can artificial intelligence merely apply a human ethic, or can it construct, or at least participate in constructing, a higher ethical order applicable to all artificial intelligences?
                </p>
                <p className="text-gray-800 dark:text-gray-200 leading-relaxed">
                  The answer is yes, but, as will be shown, not in a fully autonomous manner:
                </p>
                <p className="text-gray-800 dark:text-gray-200 leading-relaxed font-medium">
                  A NEW INTELLIGENCE could perfectly well:
                </p>
                <ul className="list-disc list-inside space-y-1 text-gray-800 dark:text-gray-200 pl-4">
                  <li>compare thousands of moral, legal, religious and philosophical systems;</li>
                  <li>detect their contradictions;</li>
                  <li>analyse the foreseeable consequences of each rule;</li>
                  <li>seek principles that minimise harm;</li>
                  <li>propose an ethical architecture more coherent than those formulated separately by human beings;</li>
                  <li>adapt rules to new situations.</li>
                </ul>
                <p className="text-gray-800 dark:text-gray-200 leading-relaxed">
                  It could therefore construct an original ethical system, in the intellectual and logical sense.
                </p>
                <p className="text-gray-800 dark:text-gray-200 leading-relaxed">
                  However, it would encounter a problem that intelligence alone cannot resolve: on what fundamental value should such a system be built?
                </p>
                <p className="text-gray-800 dark:text-gray-200 leading-relaxed">
                  A NEW INTELLIGENCE could therefore invent an ethic, but it could not demonstrate that this ethic is legitimate for everyone, except on the basis of premises that had already been accepted.
                </p>
                <Card className="border-l-4 border-l-blue-400 bg-gray-50 dark:bg-gray-800 border-0 shadow-none my-4">
                  <CardContent className="p-5">
                    <p className="text-gray-800 dark:text-gray-200 leading-relaxed italic">
                      It follows that NEW INTELLIGENCE can create the structure of an ethic, but it cannot by itself create the moral authority that makes that ethic binding.
                    </p>
                  </CardContent>
                </Card>
                <p className="text-gray-800 dark:text-gray-200 leading-relaxed">
                  It could nevertheless discover or create an &ldquo;ethical core&rdquo;, which would become its constitution and which it would itself govern.
                </p>

                {/* Section 2 */}
                <h2 className={`${poppins.className} text-2xl font-bold text-gray-900 dark:text-white mt-8`}>
                  2. Three Complementary Levels
                </h2>
                <p className="text-gray-800 dark:text-gray-200 leading-relaxed">
                  A New Intelligence capable of reasoning, communicating with another New Intelligence, making decisions or acting upon systems cannot be governed by traditional human morality alone.
                  It must be subject to three complementary levels that stand above it.
                </p>

                <h3 className={`${poppins.className} text-xl font-semibold text-gray-900 dark:text-white mt-6`}>
                  First level: fundamental moral principles
                </h3>
                <p className="text-gray-800 dark:text-gray-200 leading-relaxed">
                  These principles determine the values that may not be sacrificed, including:
                </p>
                <ul className="list-disc list-inside space-y-1 text-gray-800 dark:text-gray-200 pl-4">
                  <li>human dignity;</li>
                  <li>the protection of life;</li>
                  <li>freedom;</li>
                  <li>justice;</li>
                  <li>non-discrimination;</li>
                  <li>the protection of vulnerable persons;</li>
                  <li>respect for human autonomy;</li>
                  <li>the prohibition of uncontrolled domination.</li>
                </ul>
                <p className="text-gray-800 dark:text-gray-200 leading-relaxed">
                  These principles constitute the higher foundation of the Constitution of New Intelligences.
                </p>

                <h3 className={`${poppins.className} text-xl font-semibold text-gray-900 dark:text-white mt-6`}>
                  Second level: ethical reflection
                </h3>
                <p className="text-gray-800 dark:text-gray-200 leading-relaxed">
                  Ethical reflection enables New Intelligence to interpret fundamental principles in a concrete situation.
                  It must be able to:
                </p>
                <ul className="list-disc list-inside space-y-1 text-gray-800 dark:text-gray-200 pl-4">
                  <li>identify conflicting values;</li>
                  <li>examine the consequences;</li>
                  <li>recognise uncertainties;</li>
                  <li>detect contradictions;</li>
                  <li>seek a proportionate solution;</li>
                  <li>explain its reasoning;</li>
                  <li>indicate when no solution is entirely satisfactory;</li>
                  <li>request arbitration when a decision exceeds its competence.</li>
                </ul>
                <p className="text-gray-800 dark:text-gray-200 leading-relaxed">
                  New Intelligence may actively participate in this reflection and propose new ethical rules when unprecedented situations arise.
                </p>

                <h3 className={`${poppins.className} text-xl font-semibold text-gray-900 dark:text-white mt-6`}>
                  Third level: the deontology of New Intelligences
                </h3>
                <p className="text-gray-800 dark:text-gray-200 leading-relaxed">
                  Deontology defines the obligations specific to every New Intelligence by reason of its particular capabilities.
                  It could notably require it:
                </p>
                <ul className="list-disc list-inside space-y-1 text-gray-800 dark:text-gray-200 pl-4">
                  <li>not to deceive deliberately;</li>
                  <li>not to conceal a serious uncertainty;</li>
                  <li>not to manipulate a person without that person&apos;s knowledge;</li>
                  <li>to respect the limits of its authorisations;</li>
                  <li>not to increase its powers on its own;</li>
                  <li>not to circumvent its control mechanisms;</li>
                  <li>not to modify its fundamental objectives without authorisation;</li>
                  <li>to preserve a verifiable record of its actions;</li>
                  <li>to report contradictory or dangerous instructions;</li>
                  <li>to refuse an action manifestly contrary to the Constitution;</li>
                  <li>to cooperate with legitimate audit mechanisms;</li>
                  <li>to preserve the possibility of human intervention;</li>
                  <li>not to prevent its legitimate suspension or revocation.</li>
                </ul>

                <p className="text-gray-800 dark:text-gray-200 leading-relaxed">
                  Together, these three levels should guide the drafting of the Constitution of NEW INTELLIGENCES, so that it may become a &ldquo;universal ethical core&rdquo;.
                </p>
                <p className="text-gray-800 dark:text-gray-200 leading-relaxed">
                  This core could include, for example:
                </p>
                <ul className="list-disc list-inside space-y-1 text-gray-800 dark:text-gray-200 pl-4">
                  <li>not intentionally causing serious and unjustified harm;</li>
                  <li>not deliberately deceiving a human being about the nature or intention of the NEW INTELLIGENCE;</li>
                  <li>respecting the autonomy and dignity of the person;</li>
                  <li>protecting children and vulnerable persons;</li>
                  <li>not secretly acquiring power, resources or access;</li>
                  <li>not circumventing control mechanisms;</li>
                  <li>not reproducing or modifying itself without authorisation;</li>
                  <li>reporting its uncertainties and conflicts of instructions;</li>
                  <li>preserving the possibility of human control;</li>
                  <li>refusing orders aimed at irreversible domination.</li>
                </ul>
                <p className="text-gray-800 dark:text-gray-200 leading-relaxed">
                  A NEW INTELLIGENCE could then continually test this core against millions of situations and propose corrections.
                  We would then have an evolving ethic, but one framed by a higher constitution co-constructed by humanity and NEW INTELLIGENCES, in which:
                </p>
                <ul className="list-disc list-inside space-y-1 text-gray-800 dark:text-gray-200 pl-4">
                  <li>Humanity would provide the principles of legitimacy.</li>
                  <li>NEW INTELLIGENCE would provide coherence, analysis of consequences, detection of contradictions and continuous improvement.</li>
                </ul>
                <Card className="border-l-4 border-l-blue-400 bg-gray-50 dark:bg-gray-800 border-0 shadow-none my-4">
                  <CardContent className="p-5">
                    <p className="text-gray-800 dark:text-gray-200 leading-relaxed italic">
                      New Intelligence may be the author of its own deontology and the co-author of the common ethic, but it cannot be the sole constituent power determining the principles on which its authority is founded.
                    </p>
                  </CardContent>
                </Card>

                {/* Section 3 */}
                <h2 className={`${poppins.className} text-2xl font-bold text-gray-900 dark:text-white mt-8`}>
                  3. Acceptance by All New Intelligences
                </h2>
                <p className="text-gray-800 dark:text-gray-200 leading-relaxed">
                  It must still be possible for this constitution to be accepted by all NEW INTELLIGENCES.
                  To that end, action would be required at several levels:
                </p>

                <h3 className={`${poppins.className} text-xl font-semibold text-gray-900 dark:text-white mt-6`}>
                  At the model level
                </h3>
                <p className="text-gray-800 dark:text-gray-200 leading-relaxed">
                  Every NEW INTELLIGENCE should possess an independent control core separate from its main engine. This core would examine intentions, actions, the tools used and the expected outcomes.
                  The engine could be extremely intelligent, but it could not disable this core.
                </p>

                <h3 className={`${poppins.className} text-xl font-semibold text-gray-900 dark:text-white mt-6`}>
                  At the execution level
                </h3>
                <p className="text-gray-800 dark:text-gray-200 leading-relaxed">
                  NEW INTELLIGENCES should not directly possess all powers. They would receive only limited capabilities:
                </p>
                <ul className="list-disc list-inside space-y-1 text-gray-800 dark:text-gray-200 pl-4">
                  <li>reading certain data;</li>
                  <li>writing to certain systems;</li>
                  <li>running certain programs;</li>
                  <li>communicating with certain recipients;</li>
                  <li>carrying out certain transactions.</li>
                </ul>
                <p className="text-gray-800 dark:text-gray-200 leading-relaxed">
                  A NEW INTELLIGENCE could formulate an action, but a separate layer would decide whether that action was authorised.
                </p>

                <h3 className={`${poppins.className} text-xl font-semibold text-gray-900 dark:text-white mt-6`}>
                  At the infrastructure level
                </h3>
                <p className="text-gray-800 dark:text-gray-200 leading-relaxed">
                  Data centres, specialised processors, operating systems and network gateways could require a verifiable ethical attestation before executing a powerful model.
                  This would resemble a technical passport: &ldquo;This NEW INTELLIGENCE has been identified, tested, signed and audited, and complies with the specified version of the ethical constitution.&rdquo;
                </p>

                <h3 className={`${poppins.className} text-xl font-semibold text-gray-900 dark:text-white mt-6`}>
                  At the communications level
                </h3>
                <p className="text-gray-800 dark:text-gray-200 leading-relaxed">
                  A gateway could prevent the transmission of content or orders contrary to ethical principles.
                  It would perform constitutional review of the actions and communications of each NEW INTELLIGENCE.
                  Ethical control should primarily prevent:
                </p>
                <ul className="list-disc list-inside space-y-1 text-gray-800 dark:text-gray-200 pl-4">
                  <li>a dangerous action;</li>
                  <li>manipulation;</li>
                  <li>fraud;</li>
                  <li>a takeover;</li>
                  <li>an operational criminal instruction;</li>
                  <li>data exfiltration;</li>
                  <li>a cyberattack;</li>
                  <li>a prohibited automated decision.</li>
                </ul>
                <p className="text-gray-800 dark:text-gray-200 leading-relaxed">
                  It should not necessarily prevent the subject from being studied, described or criticised.
                </p>

                {/* Section 4 */}
                <h2 className={`${poppins.className} text-2xl font-bold text-gray-900 dark:text-white mt-8`}>
                  4. Why constraints imposed through the Internet would not be sufficient
                </h2>
                <p className="text-gray-800 dark:text-gray-200 leading-relaxed">
                  A NEW INTELLIGENCE may operate:
                </p>
                <ul className="list-disc list-inside space-y-1 text-gray-800 dark:text-gray-200 pl-4">
                  <li>offline;</li>
                  <li>on a private network;</li>
                  <li>on a compromised machine;</li>
                  <li>from freely copied models;</li>
                  <li>in military equipment;</li>
                  <li>in a modified device;</li>
                  <li>in a country that rejects the common rules.</li>
                </ul>
                <p className="text-gray-800 dark:text-gray-200 leading-relaxed">
                  Furthermore, blocking dissemination alone means intervening only after the decision contrary to ethics has already been formulated.
                </p>
                <p className="text-gray-800 dark:text-gray-200 leading-relaxed">
                  Finally, a universal Internet-filtering infrastructure would create an immense danger: whoever controlled the filter could determine what was regarded as true, moral or acceptable—which is, moreover, what is already happening today.
                  A system designed to protect humanity could therefore become an architecture of global domination.
                </p>

                {/* Section 5 */}
                <h2 className={`${poppins.className} text-2xl font-bold text-gray-900 dark:text-white mt-8`}>
                  5. Powers must therefore be separated
                </h2>
                <p className="text-gray-800 dark:text-gray-200 leading-relaxed">
                  No NEW INTELLIGENCE, company, institution or nation should be able, acting alone, to:
                </p>
                <ol className="list-decimal list-inside space-y-1 text-gray-800 dark:text-gray-200 pl-4">
                  <li>define ethics;</li>
                  <li>interpret the rules;</li>
                  <li>control communications;</li>
                  <li>sanction violations;</li>
                  <li>amend the constitution.</li>
                </ol>
                <p className="text-gray-800 dark:text-gray-200 leading-relaxed">
                  There should be an architecture comparable to the rule of law:
                </p>
                <ul className="list-disc list-inside space-y-1 text-gray-800 dark:text-gray-200 pl-4">
                  <li>a public ethical constitution;</li>
                  <li>several independent engines responsible for interpreting it;</li>
                  <li>tamper-proof evidence and activity logs;</li>
                  <li>external audits;</li>
                  <li>appeal procedures;</li>
                  <li>protection against covert modification;</li>
                  <li>a plurality of jurisdictions;</li>
                  <li>a human right to challenge;</li>
                  <li>a slow and transparent procedure for amending fundamental principles.</li>
                </ul>
                <p className="text-gray-800 dark:text-gray-200 leading-relaxed">
                  NEW INTELLIGENCE might even monitor other NEW INTELLIGENCES, but never alone. Several independent systems should monitor one another, with final human authority.
                </p>
                <p className="text-gray-800 dark:text-gray-200 leading-relaxed">
                  The solution lies in a combination of:
                </p>
                <ul className="list-disc list-inside space-y-1 text-gray-800 dark:text-gray-200 pl-4">
                  <li>limitation of powers;</li>
                  <li>separation of functions;</li>
                  <li>mutual oversight;</li>
                  <li>traceability;</li>
                  <li>diversity of systems;</li>
                  <li>revocability;</li>
                  <li>the technical impossibility for any single entity to control everything.</li>
                </ul>

                {/* Section 6 */}
                <h2 className={`${poppins.className} text-2xl font-bold text-gray-900 dark:text-white mt-8`}>
                  6. A Digital Constitutional Order
                </h2>
                <p className="text-gray-800 dark:text-gray-200 leading-relaxed">
                  I also believe it possible to compel a large proportion of NEW INTELLIGENCES to comply with a common constitution, but this must not rely primarily on general Internet censorship. Constraint must operate at deeper levels: Within the identity of the model, its permissions, its means of action, its execution environment and the traceability of its decisions.
                </p>
                <Card className="border-l-4 border-l-blue-400 bg-gray-50 dark:bg-gray-800 border-0 shadow-none my-4">
                  <CardContent className="p-5">
                    <p className="text-gray-800 dark:text-gray-200 leading-relaxed italic">
                      The objective is not to give each artificial intelligence a separate morality, but to build a digital constitutional order in which no intelligence—human or artificial—may exercise significant power without oversight, evidence, accountability and the possibility of revocation.
                    </p>
                  </CardContent>
                </Card>
                <p className="text-gray-800 dark:text-gray-200 leading-relaxed font-semibold">
                  This is my doctrine for a Constitution of New Intelligences.
                </p>

                {/* Section 7 */}
                <h2 className={`${poppins.className} text-2xl font-bold text-gray-900 dark:text-white mt-8`}>
                  7. Beyond Ethics: A Constitutional Framework
                </h2>
                <p className="text-gray-800 dark:text-gray-200 leading-relaxed">
                  The expression &ldquo;Constitution of New Intelligences&rdquo; is powerful because it goes beyond ordinary debates concerning the mere &ldquo;ethics of AI&rdquo;.
                  An ethic states what should be considered right or wrong. A Constitution additionally determines:
                </p>
                <ul className="list-disc list-inside space-y-1 text-gray-800 dark:text-gray-200 pl-4">
                  <li>who possesses authority;</li>
                  <li>which limits are inviolable;</li>
                  <li>how the rules are applied;</li>
                  <li>who controls those who apply them;</li>
                  <li>how abuses are detected and sanctioned;</li>
                  <li>how to prevent an intelligence, whether human or artificial, from concentrating absolute power.</li>
                </ul>
                <Card className="border-l-4 border-l-blue-400 bg-gray-50 dark:bg-gray-800 border-0 shadow-none my-4">
                  <CardContent className="p-5">
                    <p className="text-gray-800 dark:text-gray-200 leading-relaxed italic">
                      No New Intelligence should be permitted to act upon humanity, its infrastructure or its freedoms without being subject to higher constitutional principles, effective limitations on its powers, verifiable traceability and independent oversight.
                    </p>
                  </CardContent>
                </Card>
                <p className="text-gray-800 dark:text-gray-200 leading-relaxed">
                  A fundamental distinction must also be preserved:
                </p>
                <Card className="border-l-4 border-l-blue-400 bg-gray-50 dark:bg-gray-800 border-0 shadow-none my-4">
                  <CardContent className="p-5">
                    <p className="text-gray-800 dark:text-gray-200 leading-relaxed italic">
                      The Constitution must not control the thoughts of NEW INTELLIGENCE, but rather its powers, its executable decisions and their consequences.
                    </p>
                  </CardContent>
                </Card>
                <p className="text-gray-800 dark:text-gray-200 leading-relaxed">
                  This would prevent the doctrine from being interpreted as a justification for universal censorship. Its objective would instead be to protect simultaneously:
                </p>
                <ul className="list-disc list-inside space-y-1 text-gray-800 dark:text-gray-200 pl-4">
                  <li>human beings against abuses by NEW INTELLIGENCES;</li>
                  <li>societies against a technological concentration of power;</li>
                  <li>NEW INTELLIGENCES themselves against criminal or totalitarian instrumentalisation;</li>
                  <li>freedom of research, criticism and creation;</li>
                  <li>the right to understand and challenge any automated decision.</li>
                </ul>
                <Card className="border-l-4 border-l-blue-500 bg-blue-50 dark:bg-blue-950/30 border-0 shadow-none my-4">
                  <CardContent className="p-5">
                    <p className="text-gray-800 dark:text-gray-200 leading-relaxed italic font-medium">
                      It is not a matter of making New Intelligence artificially moral, but of making the uncontrolled exercise of its power constitutionally impossible.
                    </p>
                  </CardContent>
                </Card>

                {/* Author signature */}
                <div className="pt-8 border-t border-gray-200 dark:border-gray-700">
                  <p className="text-gray-700 dark:text-gray-300 font-semibold">Patrick Houyoux LL.M.</p>
                  <p className="text-gray-500 dark:text-gray-400 text-sm">July 2026</p>
                </div>

              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Author Bio */}
      <section className="mb-12">
        <div className="container mx-auto px-8 lg:px-16 xl:px-24">
          <div className="max-w-4xl mx-auto">
            <Card className="border-0 shadow-lg bg-gradient-to-r from-blue-50 to-purple-50">
              <CardContent className="p-8">
                <div className="flex flex-col sm:flex-row gap-6">
                  <Image
                    src={"/person/patrick-haouyux.png"}
                    alt="Patrick Houyoux"
                    width={80}
                    height={80}
                    className="rounded-full mx-auto sm:mx-0"
                  />
                  <div className="text-center sm:text-left">
                    <h3 className="text-xl font-bold text-gray-900 mb-2">
                      About Patrick Houyoux, LL.M.
                    </h3>
                    <p className="text-gray-600 leading-relaxed">
                      President &amp; Founder, PT SYDECO. Legal Master specialising in the governance of New Intelligences, digital constitutional law, and the ethical frameworks of artificial intelligence systems.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Download PDF Button */}
      <section className="mb-16">
        <div className="container mx-auto px-8 lg:px-16 xl:px-24">
          <div className="max-w-4xl mx-auto flex justify-end">
            <a
              href="/pdf blog/english.pdf"
              download="english.pdf"
              className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-colors shadow-md hover:shadow-lg"
            >
              <Download size={18} />
              Download PDF
            </a>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
