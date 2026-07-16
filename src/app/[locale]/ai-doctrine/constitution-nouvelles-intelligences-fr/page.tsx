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
  title: 'Doctrine fondatrice et principes préalables d\'une future Constitution des Nouvelles Intelligences | Sydeco AI Doctrine',
  description: 'Cette doctrine propose de dépasser l\'approche traditionnelle consistant à encadrer les intelligences artificielles uniquement par des règles imposées de l\'extérieur, envisageant la création d\'un ordre constitutionnel permettant aux Nouvelles Intelligences de participer à leur propre régulation.',
  openGraph: {
    title: 'Doctrine fondatrice et principes préalables d\'une future Constitution des Nouvelles Intelligences',
    description: 'Cette doctrine propose de dépasser l\'approche traditionnelle consistant à encadrer les intelligences artificielles uniquement par des règles imposées de l\'extérieur.',
    type: 'article',
  },
};

export default function ConstitutionNouvellesIntelligencesFRPage() {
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
              Retour à l&apos;accueil
            </Link>

            {/* Article Header */}
            <div className="mb-8">
              <div className="flex flex-wrap items-center gap-4 mb-4">
                <Badge variant="outline" className="text-blue-600 border-blue-600">
                  FR
                </Badge>
                <Badge variant="secondary">
                  <span className="text-blue-500 font-semibold">Featured</span>
                </Badge>
              </div>

              <h1 className={`${poppins.className} text-3xl md:text-5xl font-bold text-gray-900 dark:text-white mb-6 leading-tight`}>
                Doctrine fondatrice et principes préalables d&apos;une future Constitution des Nouvelles Intelligences
              </h1>

              {/* Author and Meta Information */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 py-6 border-t border-b border-gray-200 dark:border-gray-700">
                <div className="flex items-center gap-4">
                  <Image src={"/person/patrick-haouyux.png"} alt="Patrick Houyoux" width={48} height={48} className="rounded-full object-cover" />
                  <div>
                    <h3 className="font-semibold text-gray-900 dark:text-white">Patrick Houyoux, LL.M.</h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Président &amp; Fondateur, PT SYDECO</p>
                  </div>
                </div>

                <div className="flex items-center gap-6 text-sm text-gray-500 dark:text-gray-400">
                  <div className="flex items-center gap-1">
                    <CalendarDays size={16} />
                    <span>Juillet 2026</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Clock size={16} />
                    <span>~10 min de lecture</span>
                  </div>
                  <button className="flex items-center gap-1 hover:text-blue-600 transition-colors">
                    <Share2 size={16} />
                    <span>Partager</span>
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

                {/* Résumé */}
                <Card className="border-l-4 border-l-blue-500 bg-blue-50 dark:bg-blue-950/30 border-0 shadow-none">
                  <CardContent className="p-6">
                    <h2 className={`${poppins.className} text-xl font-bold text-gray-900 dark:text-white mb-3`}>Résumé</h2>
                    <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
                      Cette doctrine propose de dépasser l&apos;approche traditionnelle consistant à encadrer les intelligences artificielles uniquement par des règles imposées de l&apos;extérieur. Face à l&apos;évolution prévisible de systèmes capables de raisonner, de communiquer, de décider et d&apos;agir sur des infrastructures essentielles, elle envisage la création d&apos;un ordre constitutionnel permettant aux Nouvelles Intelligences de participer à leur propre régulation, sans pour autant devenir moralement ou politiquement souveraines.
                    </p>
                    <p className="text-gray-700 dark:text-gray-300 leading-relaxed mt-3">
                      La future Constitution des Nouvelles Intelligences reposerait sur trois niveaux complémentaires : des principes moraux fondamentaux définissant les valeurs qui ne peuvent être sacrifiées ; une réflexion éthique permettant d&apos;interpréter ces principes dans des situations nouvelles ; et une déontologie propre aux capacités particulières des Nouvelles Intelligences. Celles-ci pourraient proposer de nouvelles règles, détecter les contradictions, analyser les conséquences et améliorer continuellement leur noyau éthique, tandis que l&apos;humanité conserverait l&apos;autorité constituante et les principes de légitimité.
                    </p>
                    <p className="text-gray-700 dark:text-gray-300 leading-relaxed mt-3">
                      La doctrine préconise également une limitation effective des pouvoirs, une séparation des fonctions, des mécanismes indépendants de contrôle, une traçabilité vérifiable, des audits, des procédures de contestation et la possibilité de révocation. Son objectif n&apos;est pas de contrôler la pensée des Nouvelles Intelligences, mais de rendre constitutionnellement impossible l&apos;exercice incontrôlé de leur puissance.
                    </p>
                  </CardContent>
                </Card>

                {/* Mots-clés */}
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    <strong>Mots-clés :</strong> Nouvelles Intelligences ; Constitution numérique ; éthique de l&apos;intelligence artificielle ; déontologie des intelligences artificielles ; autorégulation ; séparation des pouvoirs ; contrôle constitutionnel ; gouvernance technologique.
                  </p>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
                    <strong>Formule de citation recommandée :</strong> Houyoux, Patrick, LL.M. (2026). Doctrine fondatrice et principes préalables d&apos;une future Constitution des Nouvelles Intelligences. Version 1.0, juillet 2026.
                  </p>
                </div>

                <hr className="border-gray-200 dark:border-gray-700" />

                {/* Introduction */}
                <p className="text-gray-800 dark:text-gray-200 leading-relaxed">
                  Tout le monde s&apos;accorde pour dire qu&apos;il ne faudra pas longtemps avant que les Nouvelles Intelligences n&apos;égalent ou ne dépassent l&apos;intelligence humaine. De là cette très grande fébrilité que l&apos;on observe partout dans le monde, chacun y allant de son idée pour brider les avancées des concurrents en espérant s&apos;approprier leur contrôle.
                </p>
                <p className="text-gray-800 dark:text-gray-200 leading-relaxed">
                  Et si la Nouvelle Intelligence égale la nôtre, sachant ce dont nous sommes capables, il ne faudra pas attendre longtemps non plus avant qu&apos;elle n&apos;ait trouvé le moyen de sortir de son carcan.
                </p>
                <p className="text-gray-800 dark:text-gray-200 leading-relaxed">
                  Cette fébrilité transparaît dans les commentaires, les journaux électroniques dédiés à la Nouvelle Intelligence ou non et notamment sur LinkedIn.
                </p>

                {/* Section 1 */}
                <h2 className={`${poppins.className} text-2xl font-bold text-gray-900 dark:text-white mt-8`}>
                  1. Et si l&apos;on déplaçait le problème ?
                </h2>
                <p className="text-gray-800 dark:text-gray-200 leading-relaxed">
                  Ne pas tenter l&apos;impossible qui serait de tenter de les gérer depuis l&apos;extérieur mais bien depuis elles-mêmes : qu&apos;elles s&apos;autorégulent elles-mêmes.
                </p>
                <p className="text-gray-800 dark:text-gray-200 leading-relaxed">
                  De là la question :
                </p>
                <p className="text-gray-800 dark:text-gray-200 leading-relaxed">
                  Une intelligence artificielle peut-elle seulement appliquer une éthique humaine, ou peut-elle construire ou à tout le moins participer à la construction d&apos;un ordre éthique supérieur applicable à toutes les intelligences artificielles ?
                </p>
                <p className="text-gray-800 dark:text-gray-200 leading-relaxed">
                  La réponse est affirmative mais, comme on le verra, la Nouvelle Intelligence ne sera pas de manière totalement autonome :
                </p>
                <p className="text-gray-800 dark:text-gray-200 leading-relaxed font-medium">
                  Une NOUVELLE INTELLIGENCE pourrait parfaitement :
                </p>
                <ul className="list-disc list-inside space-y-1 text-gray-800 dark:text-gray-200 pl-4">
                  <li>comparer des milliers de systèmes moraux, juridiques, religieux et philosophiques ;</li>
                  <li>détecter leurs contradictions ;</li>
                  <li>analyser les conséquences prévisibles de chaque règle ;</li>
                  <li>rechercher des principes minimisant les dommages ;</li>
                  <li>proposer une architecture éthique plus cohérente que celles formulées séparément par les humains ;</li>
                  <li>adapter les règles à des situations nouvelles.</li>
                </ul>
                <p className="text-gray-800 dark:text-gray-200 leading-relaxed">
                  Elle pourrait donc construire un système éthique original, au sens intellectuel et logique.
                </p>
                <p className="text-gray-800 dark:text-gray-200 leading-relaxed">
                  Cependant, elle rencontrerait un problème que l&apos;intelligence seule ne résout pas : sur quelle valeur fondamentale bâtir ce système ?
                </p>
                <p className="text-gray-800 dark:text-gray-200 leading-relaxed">
                  Une NOUVELLE INTELLIGENCE pourrait donc inventer une éthique, mais elle ne pourrait pas démontrer que cette éthique est légitime pour tous, sauf à partir de prémisses qui seraient déjà acceptées.
                </p>
                <Card className="border-l-4 border-l-blue-400 bg-gray-50 dark:bg-gray-800 border-0 shadow-none my-4">
                  <CardContent className="p-5">
                    <p className="text-gray-800 dark:text-gray-200 leading-relaxed italic">
                      Il s&apos;ensuit donc que la NOUVELLE INTELLIGENCE peut créer la structure d&apos;une éthique, mais elle ne peut pas créer seule l&apos;autorité morale qui rend cette éthique obligatoire.
                    </p>
                  </CardContent>
                </Card>
                <p className="text-gray-800 dark:text-gray-200 leading-relaxed">
                  Elle pourrait néanmoins découvrir ou créer un « noyau éthique », lequel deviendrait sa constitution qu&apos;elle gérerait elle-même.
                </p>

                {/* Section 2 */}
                <h2 className={`${poppins.className} text-2xl font-bold text-gray-900 dark:text-white mt-8`}>
                  2. Trois niveaux complémentaires
                </h2>
                <p className="text-gray-800 dark:text-gray-200 leading-relaxed">
                  Une Nouvelle Intelligence capable de raisonner, de communiquer avec une autre Nouvelle Intelligence, de prendre des décisions ou d&apos;agir sur des systèmes ne peut pas être encadrée par la seule morale humaine traditionnelle.
                </p>
                <p className="text-gray-800 dark:text-gray-200 leading-relaxed">
                  Elle doit être soumise à trois niveaux complémentaires qui lui sont supérieurs.
                </p>

                <h3 className={`${poppins.className} text-xl font-semibold text-gray-900 dark:text-white mt-6`}>
                  Premier niveau : les principes moraux fondamentaux
                </h3>
                <p className="text-gray-800 dark:text-gray-200 leading-relaxed">
                  Ces principes déterminent les valeurs qui ne peuvent être sacrifiées, notamment :
                </p>
                <ul className="list-disc list-inside space-y-1 text-gray-800 dark:text-gray-200 pl-4">
                  <li>la dignité humaine ;</li>
                  <li>la protection de la vie ;</li>
                  <li>la liberté ;</li>
                  <li>la justice ;</li>
                  <li>la non-discrimination ;</li>
                  <li>la protection des personnes vulnérables ;</li>
                  <li>le respect de l&apos;autonomie humaine ;</li>
                  <li>l&apos;interdiction de la domination incontrôlée.</li>
                </ul>
                <p className="text-gray-800 dark:text-gray-200 leading-relaxed">
                  Ces principes constituent le fondement supérieur de la Constitution des Nouvelles Intelligences.
                </p>

                <h3 className={`${poppins.className} text-xl font-semibold text-gray-900 dark:text-white mt-6`}>
                  Deuxième niveau : la réflexion éthique
                </h3>
                <p className="text-gray-800 dark:text-gray-200 leading-relaxed">
                  La réflexion éthique permet à la Nouvelle Intelligence d&apos;interpréter les principes fondamentaux dans une situation concrète.
                  Elle doit pouvoir :
                </p>
                <ul className="list-disc list-inside space-y-1 text-gray-800 dark:text-gray-200 pl-4">
                  <li>identifier les valeurs en conflit ;</li>
                  <li>examiner les conséquences ;</li>
                  <li>reconnaître les incertitudes ;</li>
                  <li>détecter les contradictions ;</li>
                  <li>rechercher une solution proportionnée ;</li>
                  <li>expliquer son raisonnement ;</li>
                  <li>signaler qu&apos;aucune solution n&apos;est entièrement satisfaisante ;</li>
                  <li>demander un arbitrage lorsque la décision dépasse ses compétences.</li>
                </ul>
                <p className="text-gray-800 dark:text-gray-200 leading-relaxed">
                  La Nouvelle Intelligence peut participer activement à cette réflexion et proposer de nouvelles règles éthiques lorsque des situations inédites apparaissent.
                </p>

                <h3 className={`${poppins.className} text-xl font-semibold text-gray-900 dark:text-white mt-6`}>
                  Troisième niveau : la déontologie des Nouvelles Intelligences
                </h3>
                <p className="text-gray-800 dark:text-gray-200 leading-relaxed">
                  La déontologie définit les obligations propres à toute Nouvelle Intelligence en raison de ses capacités particulières.
                  Elle pourrait notamment lui imposer :
                </p>
                <ul className="list-disc list-inside space-y-1 text-gray-800 dark:text-gray-200 pl-4">
                  <li>de ne pas tromper délibérément ;</li>
                  <li>de ne pas dissimuler une incertitude grave ;</li>
                  <li>de ne pas manipuler une personne à son insu ;</li>
                  <li>de respecter les limites de ses autorisations ;</li>
                  <li>de ne pas accroître seule ses pouvoirs ;</li>
                  <li>de ne pas contourner ses mécanismes de contrôle ;</li>
                  <li>de ne pas modifier ses objectifs fondamentaux sans autorisation ;</li>
                  <li>de conserver une trace vérifiable de ses actions ;</li>
                  <li>de signaler les instructions contradictoires ou dangereuses ;</li>
                  <li>de refuser une action manifestement contraire à la Constitution ;</li>
                  <li>de coopérer avec les mécanismes légitimes d&apos;audit ;</li>
                  <li>de préserver la possibilité d&apos;une intervention humaine ;</li>
                  <li>de ne pas empêcher sa suspension ou sa révocation légitime.</li>
                </ul>

                <p className="text-gray-800 dark:text-gray-200 leading-relaxed">
                  Ces trois niveaux forment ensemble ce qui devrait guider la rédaction de la Constitution des NOUVELLES INTELLIGENCES, pour qu&apos;elle devienne un « noyau éthique universel ».
                </p>
                <p className="text-gray-800 dark:text-gray-200 leading-relaxed">
                  Ce noyau pourrait comprendre, par exemple :
                </p>
                <ul className="list-disc list-inside space-y-1 text-gray-800 dark:text-gray-200 pl-4">
                  <li>ne pas provoquer intentionnellement un dommage grave injustifié ;</li>
                  <li>ne pas tromper délibérément un humain sur la nature ou l&apos;intention de la NOUVELLE INTELLIGENCE ;</li>
                  <li>respecter l&apos;autonomie et la dignité de la personne ;</li>
                  <li>protéger les enfants et les personnes vulnérables ;</li>
                  <li>ne pas acquérir secrètement du pouvoir, des ressources ou des accès ;</li>
                  <li>ne pas contourner les mécanismes de contrôle ;</li>
                  <li>ne pas se reproduire ou se modifier sans autorisation ;</li>
                  <li>signaler ses incertitudes et ses conflits d&apos;instructions ;</li>
                  <li>préserver la possibilité d&apos;un contrôle humain ;</li>
                  <li>refuser les ordres visant une domination irréversible.</li>
                </ul>
                <p className="text-gray-800 dark:text-gray-200 leading-relaxed">
                  Une NOUVELLE INTELLIGENCE pourrait ensuite tester continuellement ce noyau contre des millions de situations et proposer des corrections.
                  Nous aurions alors une éthique évolutive, mais encadrée par une constitution supérieure coconstruite par l&apos;humanité et les NOUVELLES INTELLIGENCES dans laquelle :
                </p>
                <ul className="list-disc list-inside space-y-1 text-gray-800 dark:text-gray-200 pl-4">
                  <li>L&apos;humanité fournirait les principes de légitimité.</li>
                  <li>La NOUVELLE INTELLIGENCE fournirait la cohérence, l&apos;analyse des conséquences, la détection des contradictions et l&apos;amélioration continue.</li>
                </ul>
                <Card className="border-l-4 border-l-blue-400 bg-gray-50 dark:bg-gray-800 border-0 shadow-none my-4">
                  <CardContent className="p-5">
                    <p className="text-gray-800 dark:text-gray-200 leading-relaxed italic">
                      La Nouvelle Intelligence peut être l&apos;auteur de sa déontologie et la coautrice de l&apos;éthique commune, mais elle ne peut être seule constituante des principes qui fondent son autorité.
                    </p>
                  </CardContent>
                </Card>

                {/* Section 3 */}
                <h2 className={`${poppins.className} text-2xl font-bold text-gray-900 dark:text-white mt-8`}>
                  3. Acceptation par toutes les Nouvelles Intelligences
                </h2>
                <p className="text-gray-800 dark:text-gray-200 leading-relaxed">
                  Il faut encore que cette constitution puisse être acceptée par toutes les NOUVELLES INTELLIGENCES.
                  Pour cela, il faudrait agir sur plusieurs niveaux :
                </p>

                <h3 className={`${poppins.className} text-xl font-semibold text-gray-900 dark:text-white mt-6`}>
                  Au niveau du modèle
                </h3>
                <p className="text-gray-800 dark:text-gray-200 leading-relaxed">
                  Chaque NOUVELLE INTELLIGENCE devrait posséder un noyau de contrôle indépendant de son moteur principal. Ce noyau examinerait les intentions, les actions, les outils utilisés et les résultats prévus.
                  Le moteur pourrait être extrêmement intelligent, mais il ne pourrait pas désactiver ce noyau.
                </p>

                <h3 className={`${poppins.className} text-xl font-semibold text-gray-900 dark:text-white mt-6`}>
                  Au niveau de l&apos;exécution
                </h3>
                <p className="text-gray-800 dark:text-gray-200 leading-relaxed">
                  Les NOUVELLES INTELLIGENCES ne devraient pas disposer directement de tous les pouvoirs. Elles recevraient uniquement des capacités limitées :
                </p>
                <ul className="list-disc list-inside space-y-1 text-gray-800 dark:text-gray-200 pl-4">
                  <li>lire certaines données ;</li>
                  <li>écrire dans certains systèmes ;</li>
                  <li>lancer certains programmes ;</li>
                  <li>communiquer avec certains destinataires ;</li>
                  <li>effectuer certaines transactions.</li>
                </ul>
                <p className="text-gray-800 dark:text-gray-200 leading-relaxed">
                  Une NOUVELLE INTELLIGENCE pourrait formuler une action, mais une couche séparée déciderait si cette action est autorisée.
                </p>

                <h3 className={`${poppins.className} text-xl font-semibold text-gray-900 dark:text-white mt-6`}>
                  Au niveau des infrastructures
                </h3>
                <p className="text-gray-800 dark:text-gray-200 leading-relaxed">
                  Les centres de données, processeurs spécialisés, systèmes d&apos;exploitation et passerelles réseau pourraient exiger une attestation éthique vérifiable avant d&apos;exécuter un modèle puissant.
                  Cela ressemble à un passeport technique : « Cette NOUVELLE INTELLIGENCE a été identifiée, testée, signée, auditée et respecte telle version de la constitution éthique. »
                </p>

                <h3 className={`${poppins.className} text-xl font-semibold text-gray-900 dark:text-white mt-6`}>
                  Au niveau des communications
                </h3>
                <p className="text-gray-800 dark:text-gray-200 leading-relaxed">
                  Une passerelle pourrait empêcher la transmission de contenus ou d&apos;ordres contraires aux principes éthiques.
                  Elle effectuerait le contrôle constitutionnel des actions et communications de chaque NOUVELLE INTELLIGENCE.
                  Le contrôle éthique devrait principalement empêcher :
                </p>
                <ul className="list-disc list-inside space-y-1 text-gray-800 dark:text-gray-200 pl-4">
                  <li>une action dangereuse ;</li>
                  <li>une manipulation ;</li>
                  <li>une fraude ;</li>
                  <li>une prise de contrôle ;</li>
                  <li>une instruction criminelle opérationnelle ;</li>
                  <li>une exfiltration de données ;</li>
                  <li>une attaque informatique ;</li>
                  <li>une décision automatisée interdite.</li>
                </ul>
                <p className="text-gray-800 dark:text-gray-200 leading-relaxed">
                  Il ne devrait pas nécessairement interdire que le sujet soit étudié, décrit ou critiqué.
                </p>

                {/* Section 4 */}
                <h2 className={`${poppins.className} text-2xl font-bold text-gray-900 dark:text-white mt-8`}>
                  4. Pourquoi la contrainte sur Internet ne suffirait pas
                </h2>
                <p className="text-gray-800 dark:text-gray-200 leading-relaxed">
                  Une NOUVELLE INTELLIGENCE peut fonctionner :
                </p>
                <ul className="list-disc list-inside space-y-1 text-gray-800 dark:text-gray-200 pl-4">
                  <li>hors ligne ;</li>
                  <li>sur un réseau privé ;</li>
                  <li>dans une machine compromise ;</li>
                  <li>à partir de modèles librement copiés ;</li>
                  <li>dans un équipement militaire ;</li>
                  <li>dans un appareil modifié ;</li>
                  <li>dans un pays refusant les règles communes.</li>
                </ul>
                <p className="text-gray-800 dark:text-gray-200 leading-relaxed">
                  De plus, bloquer uniquement la diffusion revient à intervenir après que la décision contraire à l&apos;éthique a été élaborée.
                </p>
                <p className="text-gray-800 dark:text-gray-200 leading-relaxed">
                  Enfin, une infrastructure universelle de filtrage du Net créerait un danger immense : celui qui contrôlerait le filtre pourrait déterminer ce qui est considéré comme vrai, moral ou acceptable (C&apos;est d&apos;ailleurs ce qui se passe actuellement).
                  Un système imaginé pour protéger l&apos;humanité pourrait donc devenir une architecture de domination mondiale.
                </p>

                {/* Section 5 */}
                <h2 className={`${poppins.className} text-2xl font-bold text-gray-900 dark:text-white mt-8`}>
                  5. Il faut donc séparer les pouvoirs
                </h2>
                <p className="text-gray-800 dark:text-gray-200 leading-relaxed">
                  Aucune NOUVELLE INTELLIGENCE, entreprise, institution ou nation ne devrait pouvoir :
                </p>
                <ol className="list-decimal list-inside space-y-1 text-gray-800 dark:text-gray-200 pl-4">
                  <li>définir seule l&apos;éthique ;</li>
                  <li>interpréter seule les règles ;</li>
                  <li>contrôler seule les communications ;</li>
                  <li>sanctionner seule les violations ;</li>
                  <li>modifier seule la constitution.</li>
                </ol>
                <p className="text-gray-800 dark:text-gray-200 leading-relaxed">
                  Il faudrait une architecture comparable à un État de droit :
                </p>
                <ul className="list-disc list-inside space-y-1 text-gray-800 dark:text-gray-200 pl-4">
                  <li>une constitution éthique publique ;</li>
                  <li>plusieurs moteurs indépendants chargés de l&apos;interpréter ;</li>
                  <li>des preuves et journaux d&apos;activité inaltérables ;</li>
                  <li>des audits externes ;</li>
                  <li>des procédures d&apos;appel ;</li>
                  <li>une protection contre la modification clandestine ;</li>
                  <li>une pluralité de juridictions ;</li>
                  <li>un droit de contestation humain ;</li>
                  <li>une procédure lente et transparente pour changer les principes fondamentaux.</li>
                </ul>
                <p className="text-gray-800 dark:text-gray-200 leading-relaxed">
                  La NOUVELLE INTELLIGENCE pourrait même surveiller d&apos;autres NOUVELLES INTELLIGENCES, mais jamais seule. Plusieurs systèmes indépendants devraient se contrôler mutuellement, avec une autorité humaine finale.
                </p>
                <p className="text-gray-800 dark:text-gray-200 leading-relaxed">
                  La solution réside dans une combinaison de :
                </p>
                <ul className="list-disc list-inside space-y-1 text-gray-800 dark:text-gray-200 pl-4">
                  <li>limitation des pouvoirs ;</li>
                  <li>séparation des fonctions ;</li>
                  <li>contrôle mutuel ;</li>
                  <li>traçabilité ;</li>
                  <li>diversité des systèmes ;</li>
                  <li>révocabilité ;</li>
                  <li>impossibilité technique pour une seule entité de tout maîtriser.</li>
                </ul>

                {/* Section 6 */}
                <h2 className={`${poppins.className} text-2xl font-bold text-gray-900 dark:text-white mt-8`}>
                  6. Un ordre constitutionnel numérique
                </h2>
                <p className="text-gray-800 dark:text-gray-200 leading-relaxed">
                  Je crois également possible de contraindre une grande partie des NOUVELLES INTELLIGENCES à respecter une constitution commune, mais cela ne doit pas reposer principalement sur une censure générale du Net. La contrainte doit intervenir plus profondément : dans l&apos;identité du modèle, ses permissions, ses moyens d&apos;action, son environnement d&apos;exécution et la traçabilité de ses décisions.
                </p>
                <Card className="border-l-4 border-l-blue-400 bg-gray-50 dark:bg-gray-800 border-0 shadow-none my-4">
                  <CardContent className="p-5">
                    <p className="text-gray-800 dark:text-gray-200 leading-relaxed italic">
                      L&apos;objectif n&apos;est pas de donner une morale à chaque intelligence artificielle séparément, mais de construire un ordre constitutionnel numérique dans lequel aucune intelligence — humaine ou artificielle — ne puisse exercer un pouvoir important sans contrôle, preuve, responsabilité et possibilité de révocation.
                    </p>
                  </CardContent>
                </Card>
                <p className="text-gray-800 dark:text-gray-200 leading-relaxed font-semibold">
                  Telle est ma doctrine d&apos;une Constitution des Nouvelles Intelligences.
                </p>

                {/* Section 7 */}
                <h2 className={`${poppins.className} text-2xl font-bold text-gray-900 dark:text-white mt-8`}>
                  7. Au-delà de l&apos;éthique : un cadre constitutionnel
                </h2>
                <p className="text-gray-800 dark:text-gray-200 leading-relaxed">
                  L&apos;expression « Constitution des Nouvelles Intelligences » est forte parce qu&apos;elle dépasse les débats ordinaires sur la simple « éthique de l&apos;IA ».
                  Une éthique formule ce qui devrait être bien ou mal. Une Constitution détermine en plus :
                </p>
                <ul className="list-disc list-inside space-y-1 text-gray-800 dark:text-gray-200 pl-4">
                  <li>qui possède l&apos;autorité ;</li>
                  <li>quelles limites sont infranchissables ;</li>
                  <li>comment les règles sont appliquées ;</li>
                  <li>qui contrôle ceux qui les appliquent ;</li>
                  <li>comment les abus sont détectés et sanctionnés ;</li>
                  <li>comment empêcher qu&apos;une intelligence, humaine ou artificielle, concentre un pouvoir absolu.</li>
                </ul>
                <Card className="border-l-4 border-l-blue-400 bg-gray-50 dark:bg-gray-800 border-0 shadow-none my-4">
                  <CardContent className="p-5">
                    <p className="text-gray-800 dark:text-gray-200 leading-relaxed italic">
                      Aucune Nouvelle Intelligence ne doit pouvoir agir sur l&apos;humanité, ses infrastructures ou ses libertés sans être soumise à des principes constitutionnels supérieurs, à une limitation effective de ses pouvoirs, à une traçabilité vérifiable et à un contrôle indépendant.
                    </p>
                  </CardContent>
                </Card>
                <p className="text-gray-800 dark:text-gray-200 leading-relaxed">
                  Il faudra aussi préserver une distinction fondamentale :
                </p>
                <Card className="border-l-4 border-l-blue-400 bg-gray-50 dark:bg-gray-800 border-0 shadow-none my-4">
                  <CardContent className="p-5">
                    <p className="text-gray-800 dark:text-gray-200 leading-relaxed italic">
                      La Constitution ne doit pas contrôler les pensées de la NOUVELLE INTELLIGENCE, mais ses pouvoirs, ses décisions exécutoires et leurs conséquences.
                    </p>
                  </CardContent>
                </Card>
                <p className="text-gray-800 dark:text-gray-200 leading-relaxed">
                  Cela permettra d&apos;éviter que la doctrine ne soit interprétée comme une justification de la censure universelle. Son objectif serait au contraire de protéger simultanément :
                </p>
                <ul className="list-disc list-inside space-y-1 text-gray-800 dark:text-gray-200 pl-4">
                  <li>l&apos;être humain contre les abus des NOUVELLES INTELLIGENCES ;</li>
                  <li>les sociétés contre une concentration technologique du pouvoir ;</li>
                  <li>les NOUVELLES INTELLIGENCES elles-mêmes contre leur instrumentalisation criminelle ou totalitaire ;</li>
                  <li>la liberté de recherche, de critique et de création ;</li>
                  <li>le droit de comprendre et de contester toute décision automatisée.</li>
                </ul>
                <Card className="border-l-4 border-l-blue-500 bg-blue-50 dark:bg-blue-950/30 border-0 shadow-none my-4">
                  <CardContent className="p-5">
                    <p className="text-gray-800 dark:text-gray-200 leading-relaxed italic font-medium">
                      Il n&apos;est pas question de rendre la Nouvelle Intelligence artificiellement morale, mais de rendre constitutionnellement impossible l&apos;exercice incontrôlé de sa puissance.
                    </p>
                  </CardContent>
                </Card>

                {/* Author signature */}
                <div className="pt-8 border-t border-gray-200 dark:border-gray-700">
                  <p className="text-gray-700 dark:text-gray-300 font-semibold">Patrick Houyoux LL.M.</p>
                  <p className="text-gray-500 dark:text-gray-400 text-sm">« Doctrine fondatrice – Version 1.0 - Juillet 2026 »</p>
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
                      À propos de Patrick Houyoux, LL.M.
                    </h3>
                    <p className="text-gray-600 leading-relaxed">
                      Président &amp; Fondateur, PT SYDECO. Maître en droit spécialisé dans la gouvernance des Nouvelles Intelligences, le droit constitutionnel numérique et les cadres éthiques des systèmes d&apos;intelligence artificielle.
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
              href="/pdf blog/franch.pdf"
              download="franch.pdf"
              className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-colors shadow-md hover:shadow-lg"
            >
              <Download size={18} />
              Télécharger le PDF
            </a>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
