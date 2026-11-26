import { DoctrineArticleShell } from "@/components/ledger/doctrine-article-shell";

export function ConstitutionFrArticle({
  backHref = "/ai-doctrine",
  backLabel = "Retour à la Doctrine IA",
}: {
  backHref?: string;
  backLabel?: string;
}) {
  return (
    <DoctrineArticleShell
      backHref={backHref}
      backLabel={backLabel}
      langCode="FR · V1.0"
      title="Doctrine fondatrice et principes préalables d'une future Constitution des Nouvelles Intelligences"
      author="Patrick Houyoux, LL.M."
      authorImage="/person/patrick-haouyux.png"
      role="Président & Fondateur, PT SYDECO"
      date="JUILLET 2026"
      readTime="~10 MIN DE LECTURE"
      pdfHref="/pdf blog/franch.pdf"
      pdfLabel="Télécharger le PDF"
      bioTitle="À propos de Patrick Houyoux, LL.M."
      bioBody="Président & Fondateur, PT SYDECO. Maître en droit spécialisé dans la gouvernance des Nouvelles Intelligences, le droit constitutionnel numérique et les cadres éthiques des systèmes d'intelligence artificielle."
    >


                {/* Résumé */}
                <blockquote className="my-6 border-l-2 border-sy-accent bg-sy-wash p-5">
                    <h2 className="mb-3 text-title text-sy-ink">Résumé</h2>
                    <p className="text-body text-sy-ink">
                      Cette doctrine propose de dépasser l&apos;approche traditionnelle consistant à encadrer les intelligences artificielles uniquement par des règles imposées de l&apos;extérieur. Face à l&apos;évolution prévisible de systèmes capables de raisonner, de communiquer, de décider et d&apos;agir sur des infrastructures essentielles, elle envisage la création d&apos;un ordre constitutionnel permettant aux Nouvelles Intelligences de participer à leur propre régulation, sans pour autant devenir moralement ou politiquement souveraines.
                    </p>
                    <p className="mt-3 text-body text-sy-ink">
                      La future Constitution des Nouvelles Intelligences reposerait sur trois niveaux complémentaires : des principes moraux fondamentaux définissant les valeurs qui ne peuvent être sacrifiées ; une réflexion éthique permettant d&apos;interpréter ces principes dans des situations nouvelles ; et une déontologie propre aux capacités particulières des Nouvelles Intelligences. Celles-ci pourraient proposer de nouvelles règles, détecter les contradictions, analyser les conséquences et améliorer continuellement leur noyau éthique, tandis que l&apos;humanité conserverait l&apos;autorité constituante et les principes de légitimité.
                    </p>
                    <p className="mt-3 text-body text-sy-ink">
                      La doctrine préconise également une limitation effective des pouvoirs, une séparation des fonctions, des mécanismes indépendants de contrôle, une traçabilité vérifiable, des audits, des procédures de contestation et la possibilité de révocation. Son objectif n&apos;est pas de contrôler la pensée des Nouvelles Intelligences, mais de rendre constitutionnellement impossible l&apos;exercice incontrôlé de leur puissance.
                    </p>
                  </blockquote>

                {/* Mots-clés */}
                <div>
                  <p className="font-mono text-mono-data text-sy-muted">
                    <strong>Mots-clés :</strong> Nouvelles Intelligences ; Constitution numérique ; éthique de l&apos;intelligence artificielle ; déontologie des intelligences artificielles ; autorégulation ; séparation des pouvoirs ; contrôle constitutionnel ; gouvernance technologique.
                  </p>
                  <p className="mt-2 font-mono text-mono-data text-sy-muted">
                    <strong>Formule de citation recommandée :</strong> Houyoux, Patrick, LL.M. (2026). Doctrine fondatrice et principes préalables d&apos;une future Constitution des Nouvelles Intelligences. Version 1.0, juillet 2026.
                  </p>
                </div>

                <hr className="border-sy-hairline" />

                {/* Introduction */}
                <p className="text-body text-sy-ink">
                  Tout le monde s&apos;accorde pour dire qu&apos;il ne faudra pas longtemps avant que les Nouvelles Intelligences n&apos;égalent ou ne dépassent l&apos;intelligence humaine. De là cette très grande fébrilité que l&apos;on observe partout dans le monde, chacun y allant de son idée pour brider les avancées des concurrents en espérant s&apos;approprier leur contrôle.
                </p>
                <p className="text-body text-sy-ink">
                  Et si la Nouvelle Intelligence égale la nôtre, sachant ce dont nous sommes capables, il ne faudra pas attendre longtemps non plus avant qu&apos;elle n&apos;ait trouvé le moyen de sortir de son carcan.
                </p>
                <p className="text-body text-sy-ink">
                  Cette fébrilité transparaît dans les commentaires, les journaux électroniques dédiés à la Nouvelle Intelligence ou non et notamment sur LinkedIn.
                </p>

                {/* Section 1 */}
                <h2 className="mt-10 text-h3 text-sy-ink">
                  1. Et si l&apos;on déplaçait le problème ?
                </h2>
                <p className="text-body text-sy-ink">
                  Ne pas tenter l&apos;impossible qui serait de tenter de les gérer depuis l&apos;extérieur mais bien depuis elles-mêmes : qu&apos;elles s&apos;autorégulent elles-mêmes.
                </p>
                <p className="text-body text-sy-ink">
                  De là la question :
                </p>
                <p className="text-body text-sy-ink">
                  Une intelligence artificielle peut-elle seulement appliquer une éthique humaine, ou peut-elle construire ou à tout le moins participer à la construction d&apos;un ordre éthique supérieur applicable à toutes les intelligences artificielles ?
                </p>
                <p className="text-body text-sy-ink">
                  La réponse est affirmative mais, comme on le verra, la Nouvelle Intelligence ne sera pas de manière totalement autonome :
                </p>
                <p className="text-body font-medium text-sy-ink">
                  Une NOUVELLE INTELLIGENCE pourrait parfaitement :
                </p>
                <ul className="list-disc space-y-2 pl-5 text-body text-sy-ink">
                  <li>comparer des milliers de systèmes moraux, juridiques, religieux et philosophiques ;</li>
                  <li>détecter leurs contradictions ;</li>
                  <li>analyser les conséquences prévisibles de chaque règle ;</li>
                  <li>rechercher des principes minimisant les dommages ;</li>
                  <li>proposer une architecture éthique plus cohérente que celles formulées séparément par les humains ;</li>
                  <li>adapter les règles à des situations nouvelles.</li>
                </ul>
                <p className="text-body text-sy-ink">
                  Elle pourrait donc construire un système éthique original, au sens intellectuel et logique.
                </p>
                <p className="text-body text-sy-ink">
                  Cependant, elle rencontrerait un problème que l&apos;intelligence seule ne résout pas : sur quelle valeur fondamentale bâtir ce système ?
                </p>
                <p className="text-body text-sy-ink">
                  Une NOUVELLE INTELLIGENCE pourrait donc inventer une éthique, mais elle ne pourrait pas démontrer que cette éthique est légitime pour tous, sauf à partir de prémisses qui seraient déjà acceptées.
                </p>
                <blockquote className="my-6 border-l-2 border-sy-control-line bg-sy-paper p-5">
                    <p className="text-body italic text-sy-ink">
                      Il s&apos;ensuit donc que la NOUVELLE INTELLIGENCE peut créer la structure d&apos;une éthique, mais elle ne peut pas créer seule l&apos;autorité morale qui rend cette éthique obligatoire.
                    </p>
                  </blockquote>
                <p className="text-body text-sy-ink">
                  Elle pourrait néanmoins découvrir ou créer un « noyau éthique », lequel deviendrait sa constitution qu&apos;elle gérerait elle-même.
                </p>

                {/* Section 2 */}
                <h2 className="mt-10 text-h3 text-sy-ink">
                  2. Trois niveaux complémentaires
                </h2>
                <p className="text-body text-sy-ink">
                  Une Nouvelle Intelligence capable de raisonner, de communiquer avec une autre Nouvelle Intelligence, de prendre des décisions ou d&apos;agir sur des systèmes ne peut pas être encadrée par la seule morale humaine traditionnelle.
                </p>
                <p className="text-body text-sy-ink">
                  Elle doit être soumise à trois niveaux complémentaires qui lui sont supérieurs.
                </p>

                <h3 className="mt-6 text-title text-sy-ink">
                  Premier niveau : les principes moraux fondamentaux
                </h3>
                <p className="text-body text-sy-ink">
                  Ces principes déterminent les valeurs qui ne peuvent être sacrifiées, notamment :
                </p>
                <ul className="list-disc space-y-2 pl-5 text-body text-sy-ink">
                  <li>la dignité humaine ;</li>
                  <li>la protection de la vie ;</li>
                  <li>la liberté ;</li>
                  <li>la justice ;</li>
                  <li>la non-discrimination ;</li>
                  <li>la protection des personnes vulnérables ;</li>
                  <li>le respect de l&apos;autonomie humaine ;</li>
                  <li>l&apos;interdiction de la domination incontrôlée.</li>
                </ul>
                <p className="text-body text-sy-ink">
                  Ces principes constituent le fondement supérieur de la Constitution des Nouvelles Intelligences.
                </p>

                <h3 className="mt-6 text-title text-sy-ink">
                  Deuxième niveau : la réflexion éthique
                </h3>
                <p className="text-body text-sy-ink">
                  La réflexion éthique permet à la Nouvelle Intelligence d&apos;interpréter les principes fondamentaux dans une situation concrète.
                  Elle doit pouvoir :
                </p>
                <ul className="list-disc space-y-2 pl-5 text-body text-sy-ink">
                  <li>identifier les valeurs en conflit ;</li>
                  <li>examiner les conséquences ;</li>
                  <li>reconnaître les incertitudes ;</li>
                  <li>détecter les contradictions ;</li>
                  <li>rechercher une solution proportionnée ;</li>
                  <li>expliquer son raisonnement ;</li>
                  <li>signaler qu&apos;aucune solution n&apos;est entièrement satisfaisante ;</li>
                  <li>demander un arbitrage lorsque la décision dépasse ses compétences.</li>
                </ul>
                <p className="text-body text-sy-ink">
                  La Nouvelle Intelligence peut participer activement à cette réflexion et proposer de nouvelles règles éthiques lorsque des situations inédites apparaissent.
                </p>

                <h3 className="mt-6 text-title text-sy-ink">
                  Troisième niveau : la déontologie des Nouvelles Intelligences
                </h3>
                <p className="text-body text-sy-ink">
                  La déontologie définit les obligations propres à toute Nouvelle Intelligence en raison de ses capacités particulières.
                  Elle pourrait notamment lui imposer :
                </p>
                <ul className="list-disc space-y-2 pl-5 text-body text-sy-ink">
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

                <p className="text-body text-sy-ink">
                  Ces trois niveaux forment ensemble ce qui devrait guider la rédaction de la Constitution des NOUVELLES INTELLIGENCES, pour qu&apos;elle devienne un « noyau éthique universel ».
                </p>
                <p className="text-body text-sy-ink">
                  Ce noyau pourrait comprendre, par exemple :
                </p>
                <ul className="list-disc space-y-2 pl-5 text-body text-sy-ink">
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
                <p className="text-body text-sy-ink">
                  Une NOUVELLE INTELLIGENCE pourrait ensuite tester continuellement ce noyau contre des millions de situations et proposer des corrections.
                  Nous aurions alors une éthique évolutive, mais encadrée par une constitution supérieure coconstruite par l&apos;humanité et les NOUVELLES INTELLIGENCES dans laquelle :
                </p>
                <ul className="list-disc space-y-2 pl-5 text-body text-sy-ink">
                  <li>L&apos;humanité fournirait les principes de légitimité.</li>
                  <li>La NOUVELLE INTELLIGENCE fournirait la cohérence, l&apos;analyse des conséquences, la détection des contradictions et l&apos;amélioration continue.</li>
                </ul>
                <blockquote className="my-6 border-l-2 border-sy-control-line bg-sy-paper p-5">
                    <p className="text-body italic text-sy-ink">
                      La Nouvelle Intelligence peut être l&apos;auteur de sa déontologie et la coautrice de l&apos;éthique commune, mais elle ne peut être seule constituante des principes qui fondent son autorité.
                    </p>
                  </blockquote>

                {/* Section 3 */}
                <h2 className="mt-10 text-h3 text-sy-ink">
                  3. Acceptation par toutes les Nouvelles Intelligences
                </h2>
                <p className="text-body text-sy-ink">
                  Il faut encore que cette constitution puisse être acceptée par toutes les NOUVELLES INTELLIGENCES.
                  Pour cela, il faudrait agir sur plusieurs niveaux :
                </p>

                <h3 className="mt-6 text-title text-sy-ink">
                  Au niveau du modèle
                </h3>
                <p className="text-body text-sy-ink">
                  Chaque NOUVELLE INTELLIGENCE devrait posséder un noyau de contrôle indépendant de son moteur principal. Ce noyau examinerait les intentions, les actions, les outils utilisés et les résultats prévus.
                  Le moteur pourrait être extrêmement intelligent, mais il ne pourrait pas désactiver ce noyau.
                </p>

                <h3 className="mt-6 text-title text-sy-ink">
                  Au niveau de l&apos;exécution
                </h3>
                <p className="text-body text-sy-ink">
                  Les NOUVELLES INTELLIGENCES ne devraient pas disposer directement de tous les pouvoirs. Elles recevraient uniquement des capacités limitées :
                </p>
                <ul className="list-disc space-y-2 pl-5 text-body text-sy-ink">
                  <li>lire certaines données ;</li>
                  <li>écrire dans certains systèmes ;</li>
                  <li>lancer certains programmes ;</li>
                  <li>communiquer avec certains destinataires ;</li>
                  <li>effectuer certaines transactions.</li>
                </ul>
                <p className="text-body text-sy-ink">
                  Une NOUVELLE INTELLIGENCE pourrait formuler une action, mais une couche séparée déciderait si cette action est autorisée.
                </p>

                <h3 className="mt-6 text-title text-sy-ink">
                  Au niveau des infrastructures
                </h3>
                <p className="text-body text-sy-ink">
                  Les centres de données, processeurs spécialisés, systèmes d&apos;exploitation et passerelles réseau pourraient exiger une attestation éthique vérifiable avant d&apos;exécuter un modèle puissant.
                  Cela ressemble à un passeport technique : « Cette NOUVELLE INTELLIGENCE a été identifiée, testée, signée, auditée et respecte telle version de la constitution éthique. »
                </p>

                <h3 className="mt-6 text-title text-sy-ink">
                  Au niveau des communications
                </h3>
                <p className="text-body text-sy-ink">
                  Une passerelle pourrait empêcher la transmission de contenus ou d&apos;ordres contraires aux principes éthiques.
                  Elle effectuerait le contrôle constitutionnel des actions et communications de chaque NOUVELLE INTELLIGENCE.
                  Le contrôle éthique devrait principalement empêcher :
                </p>
                <ul className="list-disc space-y-2 pl-5 text-body text-sy-ink">
                  <li>une action dangereuse ;</li>
                  <li>une manipulation ;</li>
                  <li>une fraude ;</li>
                  <li>une prise de contrôle ;</li>
                  <li>une instruction criminelle opérationnelle ;</li>
                  <li>une exfiltration de données ;</li>
                  <li>une attaque informatique ;</li>
                  <li>une décision automatisée interdite.</li>
                </ul>
                <p className="text-body text-sy-ink">
                  Il ne devrait pas nécessairement interdire que le sujet soit étudié, décrit ou critiqué.
                </p>

                {/* Section 4 */}
                <h2 className="mt-10 text-h3 text-sy-ink">
                  4. Pourquoi la contrainte sur Internet ne suffirait pas
                </h2>
                <p className="text-body text-sy-ink">
                  Une NOUVELLE INTELLIGENCE peut fonctionner :
                </p>
                <ul className="list-disc space-y-2 pl-5 text-body text-sy-ink">
                  <li>hors ligne ;</li>
                  <li>sur un réseau privé ;</li>
                  <li>dans une machine compromise ;</li>
                  <li>à partir de modèles librement copiés ;</li>
                  <li>dans un équipement militaire ;</li>
                  <li>dans un appareil modifié ;</li>
                  <li>dans un pays refusant les règles communes.</li>
                </ul>
                <p className="text-body text-sy-ink">
                  De plus, bloquer uniquement la diffusion revient à intervenir après que la décision contraire à l&apos;éthique a été élaborée.
                </p>
                <p className="text-body text-sy-ink">
                  Enfin, une infrastructure universelle de filtrage du Net créerait un danger immense : celui qui contrôlerait le filtre pourrait déterminer ce qui est considéré comme vrai, moral ou acceptable (C&apos;est d&apos;ailleurs ce qui se passe actuellement).
                  Un système imaginé pour protéger l&apos;humanité pourrait donc devenir une architecture de domination mondiale.
                </p>

                {/* Section 5 */}
                <h2 className="mt-10 text-h3 text-sy-ink">
                  5. Il faut donc séparer les pouvoirs
                </h2>
                <p className="text-body text-sy-ink">
                  Aucune NOUVELLE INTELLIGENCE, entreprise, institution ou nation ne devrait pouvoir :
                </p>
                <ol className="list-decimal space-y-2 pl-5 text-body text-sy-ink">
                  <li>définir seule l&apos;éthique ;</li>
                  <li>interpréter seule les règles ;</li>
                  <li>contrôler seule les communications ;</li>
                  <li>sanctionner seule les violations ;</li>
                  <li>modifier seule la constitution.</li>
                </ol>
                <p className="text-body text-sy-ink">
                  Il faudrait une architecture comparable à un État de droit :
                </p>
                <ul className="list-disc space-y-2 pl-5 text-body text-sy-ink">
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
                <p className="text-body text-sy-ink">
                  La NOUVELLE INTELLIGENCE pourrait même surveiller d&apos;autres NOUVELLES INTELLIGENCES, mais jamais seule. Plusieurs systèmes indépendants devraient se contrôler mutuellement, avec une autorité humaine finale.
                </p>
                <p className="text-body text-sy-ink">
                  La solution réside dans une combinaison de :
                </p>
                <ul className="list-disc space-y-2 pl-5 text-body text-sy-ink">
                  <li>limitation des pouvoirs ;</li>
                  <li>séparation des fonctions ;</li>
                  <li>contrôle mutuel ;</li>
                  <li>traçabilité ;</li>
                  <li>diversité des systèmes ;</li>
                  <li>révocabilité ;</li>
                  <li>impossibilité technique pour une seule entité de tout maîtriser.</li>
                </ul>

                {/* Section 6 */}
                <h2 className="mt-10 text-h3 text-sy-ink">
                  6. Un ordre constitutionnel numérique
                </h2>
                <p className="text-body text-sy-ink">
                  Je crois également possible de contraindre une grande partie des NOUVELLES INTELLIGENCES à respecter une constitution commune, mais cela ne doit pas reposer principalement sur une censure générale du Net. La contrainte doit intervenir plus profondément : dans l&apos;identité du modèle, ses permissions, ses moyens d&apos;action, son environnement d&apos;exécution et la traçabilité de ses décisions.
                </p>
                <blockquote className="my-6 border-l-2 border-sy-control-line bg-sy-paper p-5">
                    <p className="text-body italic text-sy-ink">
                      L&apos;objectif n&apos;est pas de donner une morale à chaque intelligence artificielle séparément, mais de construire un ordre constitutionnel numérique dans lequel aucune intelligence — humaine ou artificielle — ne puisse exercer un pouvoir important sans contrôle, preuve, responsabilité et possibilité de révocation.
                    </p>
                  </blockquote>
                <p className="text-body font-semibold text-sy-ink">
                  Telle est ma doctrine d&apos;une Constitution des Nouvelles Intelligences.
                </p>

                {/* Section 7 */}
                <h2 className="mt-10 text-h3 text-sy-ink">
                  7. Au-delà de l&apos;éthique : un cadre constitutionnel
                </h2>
                <p className="text-body text-sy-ink">
                  L&apos;expression « Constitution des Nouvelles Intelligences » est forte parce qu&apos;elle dépasse les débats ordinaires sur la simple « éthique de l&apos;IA ».
                  Une éthique formule ce qui devrait être bien ou mal. Une Constitution détermine en plus :
                </p>
                <ul className="list-disc space-y-2 pl-5 text-body text-sy-ink">
                  <li>qui possède l&apos;autorité ;</li>
                  <li>quelles limites sont infranchissables ;</li>
                  <li>comment les règles sont appliquées ;</li>
                  <li>qui contrôle ceux qui les appliquent ;</li>
                  <li>comment les abus sont détectés et sanctionnés ;</li>
                  <li>comment empêcher qu&apos;une intelligence, humaine ou artificielle, concentre un pouvoir absolu.</li>
                </ul>
                <blockquote className="my-6 border-l-2 border-sy-control-line bg-sy-paper p-5">
                    <p className="text-body italic text-sy-ink">
                      Aucune Nouvelle Intelligence ne doit pouvoir agir sur l&apos;humanité, ses infrastructures ou ses libertés sans être soumise à des principes constitutionnels supérieurs, à une limitation effective de ses pouvoirs, à une traçabilité vérifiable et à un contrôle indépendant.
                    </p>
                  </blockquote>
                <p className="text-body text-sy-ink">
                  Il faudra aussi préserver une distinction fondamentale :
                </p>
                <blockquote className="my-6 border-l-2 border-sy-control-line bg-sy-paper p-5">
                    <p className="text-body italic text-sy-ink">
                      La Constitution ne doit pas contrôler les pensées de la NOUVELLE INTELLIGENCE, mais ses pouvoirs, ses décisions exécutoires et leurs conséquences.
                    </p>
                  </blockquote>
                <p className="text-body text-sy-ink">
                  Cela permettra d&apos;éviter que la doctrine ne soit interprétée comme une justification de la censure universelle. Son objectif serait au contraire de protéger simultanément :
                </p>
                <ul className="list-disc space-y-2 pl-5 text-body text-sy-ink">
                  <li>l&apos;être humain contre les abus des NOUVELLES INTELLIGENCES ;</li>
                  <li>les sociétés contre une concentration technologique du pouvoir ;</li>
                  <li>les NOUVELLES INTELLIGENCES elles-mêmes contre leur instrumentalisation criminelle ou totalitaire ;</li>
                  <li>la liberté de recherche, de critique et de création ;</li>
                  <li>le droit de comprendre et de contester toute décision automatisée.</li>
                </ul>
                <blockquote className="my-6 border-l-2 border-sy-accent bg-sy-wash p-5">
                    <p className="text-body font-medium italic text-sy-ink">
                      Il n&apos;est pas question de rendre la Nouvelle Intelligence artificiellement morale, mais de rendre constitutionnellement impossible l&apos;exercice incontrôlé de sa puissance.
                    </p>
                  </blockquote>

                {/* Author signature */}
                <div className="border-t border-sy-hairline pt-8">
                  <p className="text-title-s text-sy-ink">Patrick Houyoux LL.M.</p>
                  <p className="mt-1 font-mono text-mono-data text-sy-muted">« Doctrine fondatrice – Version 1.0 - Juillet 2026 »</p>
                </div>


    </DoctrineArticleShell>
  );
}
