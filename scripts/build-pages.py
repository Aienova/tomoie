# One-off content generator: writes src/app/data/pages.json — the single source of truth the
# router renders every page from — from the compact page definitions below (French only for the
# France launch; add "en"/... keys to L() calls when the site goes European).
#
# Run from the project root: `python scripts/build-pages.py`. Editing pages.json by hand afterwards
# is perfectly fine; re-running this script overwrites it.

import json
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "src", "app", "data", "pages.json")
BLOG = json.load(open(os.path.join(ROOT, "src", "app", "data", "blog.json"), encoding="utf-8"))


def L(text):
    return {"fr": text}


def img(key):
    return f"/src/app/media/images/pexels/{key}.jpg"


def section(type_, fragment, **fields):
    entry = {"fragment": fragment, "type": type_, "backGroundColor": None, "backGroundImage": None}
    for key, value in fields.items():
        entry[key] = L(value) if isinstance(value, str) and key not in ("image", "direction", "sectionKey", "layout", "costSimulatorUrl", "directoryUrl", "vulnerabilityUrl", "quoteUrl", "joinUrl", "logo") else value
    return entry


def page_start(title, crumb, children=None):
    return section("text-image", "tomoie-page-start", title=title, breadcumbTitle=crumb, children=children or [])


def text_image(title, crumb, description, image, cta_label, cta_url, direction="left", key=None):
    entry = section("text-image", "tomoie-text-image-regular", title=title, breadcumbTitle=crumb, description=description,
                    image=img(image), direction=direction, cta={"label": L(cta_label), "url": cta_url})
    if key:
        entry["sectionKey"] = key
    return entry


def cards(title, crumb, items, description=None, columns=3, note=None, cta=None):
    entry = section("grid", "tomoie-card-grid", title=title, breadcumbTitle=crumb, columns=columns,
                    items=[{k: (L(v) if k in ("title", "description") else v) for k, v in item.items()} for item in items])
    if description:
        entry["description"] = L(description)
    if note:
        entry["note"] = L(note)
    if cta:
        entry["cta"] = {"label": L(cta[0]), "url": cta[1]}
    return entry


def steps(title, crumb, items, description=None, layout="grid", note=None, cta=None):
    entry = section("grid", "tomoie-steps", title=title, breadcumbTitle=crumb, layout=layout,
                    items=[{"title": L(t), "description": L(d), **({"kicker": L(k)} if k else {})} for t, d, k in items])
    if description:
        entry["description"] = L(description)
    if note:
        entry["note"] = L(note)
    if cta:
        entry["cta"] = {"label": L(cta[0]), "url": cta[1]}
    return entry


def mosaic(items):
    return section("grid", "tomoie-mosaic", items=[
        {"image": img(i), "label": L(label), **({"url": target} if target.startswith("/") else {"targetSectionKey": target}),
         **({"size": "large"} if large else {})}
        for i, label, target, large in items])


def text_button(title, crumb, description, label, url):
    return section("text-image", "tomoie-text-button", title=title, breadcumbTitle=crumb, description=description,
                   button={"label": L(label), "url": url})


def cta_bar(message=None, label=None, url=None):
    entry = section("text-image", "tomoie-cta-bar")
    if message:
        entry["message"] = L(message)
        entry["button"] = {"label": L(label), "url": url}
    return entry


def labels(mapping):
    return {key: L(value) for key, value in mapping.items()}


def article(path_key, folder):
    return section("text-image", "tomoie-article-regular",
                   source={"type": "local", "path": L(f"/src/app/data/articles/{folder}/fr.html")},
                   loadingLabel="Chargement du contenu...", errorLabel="Impossible de charger ce contenu pour le moment.")


def page(slug, url, title, description, structure, home=False):
    return {"slug": slug, "title": L(title), "url": url, "description": L(description), "isHomePage": home, "structure": structure}


VIDEO_TOOLS = [
    {"key": "teams", "icon": "fa-brands fa-microsoft", "label": L("Microsoft Teams")},
    {"key": "meet", "icon": "fa-brands fa-google", "label": L("Google Meet")},
    {"key": "phone", "icon": "fa fa-phone", "label": L("Téléphone")}
]


def calendar(disabled_hint):
    return section("calendar", "tomoie-calendar-booking", title="Choisissez une date et une heure",
                   selectDayHint="Sélectionnez d'abord un jour dans le calendrier.", disabledHint=disabled_hint,
                   selectedLabel="Rendez-vous sélectionné :")


def options(pairs):
    return [{"key": k, "label": L(v)} for k, v in pairs]


# ------------------------------------------------------------------------------------------------
# Simulator labels
# ------------------------------------------------------------------------------------------------

VULNERABILITY_LABELS = labels({
    "progress": "Progression du questionnaire",
    "step1": "Localisation", "step2": "Bâti & enveloppe", "step3": "Énergie & usages", "stepResult": "Votre analyse",
    "department": "Département", "altitude": "Altitude", "housingType": "Type de logement", "surface": "Surface habitable (m²)",
    "climateZone": "Zone climatique", "period": "Année de construction", "roof": "Toiture / combles", "walls": "Murs",
    "floor": "Plancher bas", "windows": "Fenêtres", "ventilation": "Ventilation", "energy": "Énergie de chauffage principale",
    "heatingAge": "Âge du système de chauffage", "knownLabel": "Étiquette DPE actuelle (si connue)", "knownLabelNone": "Je ne la connais pas",
    "signs": "Ce que vous constatez au quotidien", "humiditySigns": "Traces d'humidité, moisissures ou condensation",
    "draftSigns": "Courants d'air, parois froides", "overheatingSigns": "Logement trop chaud en été",
    "previous": "Précédent", "next": "Suivant", "seeResults": "Voir mon analyse",
    "verdictKicker": "Verdict Tomoie",
    "verdict-deep": "Une rénovation d'ampleur est recommandée",
    "verdict-deep-text": "Votre logement cumule plusieurs points faibles : traiter l'ensemble (enveloppe, ventilation, chauffage) en une opération coordonnée permettra de gagner plusieurs classes et d'éviter les travaux incohérents. Un audit énergétique est vivement conseillé.",
    "verdict-targeted": "Une rénovation ciblée par étapes est pertinente",
    "verdict-targeted-text": "Votre logement présente des faiblesses identifiées mais pas généralisées : quelques travaux bien ordonnés, en commençant par l'enveloppe, devraient améliorer nettement le confort et la facture.",
    "verdict-light": "Pas de rénovation lourde nécessaire",
    "verdict-light-text": "Votre logement semble déjà correctement protégé. Des optimisations légères (réglages, entretien, petits travaux) suffisent généralement à maintenir sa performance.",
    "mapTitle": "Votre carte de vulnérabilité", "mapLegend": "A = vulnérabilité faible · G = vulnérabilité forte. La barre indique le score de 0 à 100 sur chaque axe.",
    "axisClimate": "Climat & territoire", "axisEnvelope": "Bâti & enveloppe", "axisEnergy": "Usages & énergie", "axisRisks": "Exposition aux risques",
    "labelTitle": "Étiquette énergie estimée", "today": "Aujourd'hui", "afterWorks": "Après rénovation",
    "primaryEnergy": "Énergie primaire", "emissions": "Émissions", "bill": "Facture estimée", "billAfter": "Facture après rénovation",
    "knownLabelMatch": "Notre estimation est cohérente avec l'étiquette de votre DPE.",
    "knownLabelGap": "Notre estimation s'écarte de votre DPE : les hypothèses statistiques ne remplacent pas un diagnostic. Fiez-vous au DPE officiel et faites réaliser un audit.",
    "rentalWarning": "Logement mis en location ? Les logements classés G ne peuvent plus être proposés à la location depuis 2025 ; ce sera le cas des F en 2028 et des E en 2034.",
    "recommendationsTitle": "Vos priorités de travaux",
    "recoRoof": "Isoler la toiture ou les combles", "recoRoof-text": "C'est le premier poste de déperditions (25 à 30 % dans une maison non isolée) et souvent le geste le plus rentable.",
    "recoWalls": "Isoler les murs", "recoWalls-text": "Par l'extérieur pour traiter les ponts thermiques, ou par l'intérieur si la façade doit être préservée : 20 à 25 % des pertes.",
    "recoVentilation": "Installer ou améliorer la ventilation", "recoVentilation-text": "Indispensable dès que l'on isole : une VMC protège le bâti de l'humidité et la santé des occupants.",
    "recoWindows": "Remplacer les menuiseries", "recoWindows-text": "Des fenêtres performantes réduisent les pertes (10 à 15 %) et suppriment les sensations de paroi froide.",
    "recoFloor": "Isoler le plancher bas", "recoFloor-text": "Par la cave ou le vide sanitaire : un gain de confort immédiat pour 7 à 10 % des pertes.",
    "recoHeating": "Remplacer le système de chauffage — après l'isolation", "recoHeating-text": "Une fois l'enveloppe traitée, un générateur plus petit et plus sobre (pompe à chaleur, biomasse) suffira : moins cher à l'achat et à l'usage.",
    "recoSummer": "Anticiper le confort d'été", "recoSummer-text": "Protections solaires extérieures, isolants à fort déphasage en toiture, ventilation nocturne : votre territoire est exposé à la surchauffe.",
    "recoHumidity": "Faire diagnostiquer l'humidité en priorité", "recoHumidity-text": "Avant d'isoler, identifiez l'origine de l'humidité (remontées capillaires, infiltrations, ventilation) pour ne pas l'enfermer dans les parois.",
    "recoMaintain": "Entretenir et optimiser", "recoMaintain-text": "Entretien annuel du chauffage, régulation et programmation, purge des radiateurs : de petits gestes pour conserver la performance.",
    "ctaCosts": "Estimer le coût des travaux", "ctaDirectory": "Trouver un professionnel près de chez moi", "restart": "Recommencer",
    "disclaimer": "Estimation indicative fondée sur des données statistiques par zone climatique et époque de construction. Elle ne remplace ni un DPE, ni un audit énergétique, ni une étude thermique. Vos réponses restent dans votre navigateur."
})

COST_LABELS = labels({
    "dwellingTitle": "Votre logement", "department": "Département", "housingType": "Type de logement", "house": "Maison individuelle",
    "apartment": "Appartement", "surface": "Surface habitable (m²)", "levels": "Niveaux chauffés", "levels1": "Plain-pied",
    "levels2": "2 niveaux", "levels3": "3 niveaux", "annualBill": "Facture d'énergie annuelle (€) — facultatif",
    "priceIndex": "indice de prix régional",
    "family-envelope": "Isolation & menuiseries", "family-systems": "Ventilation, chauffage & eau chaude", "family-production": "Production d'énergie",
    "material": "Matériau / équipement", "quantity": "Quantité", "power": "Puissance",
    "summaryTitle": "Votre estimation", "emptySelection": "Cochez au moins un lot de travaux pour obtenir une estimation.",
    "totalTtc": "Budget estimé TTC (fourniture et pose)", "totalHt": "Hors taxes", "materialsShare": "dont matériaux",
    "savings": "Économies d'énergie estimées", "payback": "Retour sur investissement", "years": "ans",
    "beforeAids": "Avant déduction des aides éventuelles. Fourchettes régionales indicatives.",
    "ctaDirectory": "Trouver des artisans et fournisseurs",
    "detailTitle": "Détail des travaux et matériaux nécessaires", "colLot": "Lot", "colQuantity": "Quantité", "colMaterials": "Matériaux à prévoir",
    "colVat": "TVA", "colCost": "Coût TTC", "biosourced": "Biosourcé",
    "aidsTitle": "Aides et financements à vérifier", "aidsHint": "Le montant des aides dépend de vos revenus, du gain énergétique et de la date du projet. Pour mesurer ce gain,",
    "aidsHintLink": "évaluez d'abord la vulnérabilité de votre logement.",
    "disclaimer": "Fourchettes de prix moyens constatés (fourniture et pose), ajustées par région, et quantités estimées à partir de la surface. Taux de TVA indicatifs. Seuls les devis de professionnels après visite font foi."
})

DIRECTORY_LABELS = labels({
    "demoBanner": "Annuaire de démonstration : les entreprises présentées sont fictives, en attendant le référencement des premiers partenaires.",
    "regions": "Filtrer par région", "allRegions": "Toute la France", "searchPlaceholder": "Nom, ville, spécialité...",
    "type": "Type de professionnel", "allTypes": "Tous les types", "trade": "Spécialité", "allTrades": "Toutes les spécialités",
    "sort": "Trier par", "sortRating": "Meilleure note", "sortReviews": "Nombre d'avis", "sortExperience": "Ancienneté",
    "rgeOnly": "Qualification RGE déclarée uniquement", "resultsSingular": "professionnel", "resultsPlural": "professionnels",
    "noResults": "Aucun professionnel ne correspond à ces critères pour le moment.", "resetFilters": "Réinitialiser les filtres",
    "demoTag": "Fiche démo", "rgeTag": "RGE déclaré", "reviews": "avis", "yearsActive": "ans d'activité", "radius": "rayon d'intervention",
    "askQuote": "Demander un devis", "askPrice": "Demander un prix",
    "joinText": "Vous êtes artisan, constructeur, bureau d'études ou fournisseur ?", "joinButton": "Rejoindre l'annuaire Tomoie"
})

BLOG_LIST_COMMON = dict(allLabel="Tous les articles", readMoreLabel="Lire l'article", minutesLabel="min de lecture")

# ------------------------------------------------------------------------------------------------
# Pages
# ------------------------------------------------------------------------------------------------

pages = []

pages.append(page("home", "/", "Accueil",
    "Tomoie, la plateforme de la construction et de la rénovation énergétique : simulez la vulnérabilité de votre logement, estimez vos travaux et trouvez les bons professionnels.",
    [
        section("banner", "tomoie-banner-hero", logo="/src/app/media/images/logo.png",
                headline="Rénover ou construire performant, au bon coût, avec les bons professionnels",
                images=[img("house-solar-roof"), img("eco-house"), img("old-stone-house"), img("new-construction")],
                imageDuration=7000, slideDuration=5000, imageOpacity=0.24,
                slides=[L("Votre logement a-t-il vraiment besoin d'une rénovation ? Faites le test."),
                        L("Comparez les scénarios de travaux, les matériaux et leurs coûts."),
                        L("Trouvez des artisans, constructeurs et fournisseurs près de chez vous."),
                        L("De la première simulation au suivi du chantier, un seul parcours.")],
                ctas=[{"label": L("Tester ma vulnérabilité énergétique"), "url": "/simulateurs/vulnerabilite-energetique", "icon": "fa fa-bolt"},
                      {"label": L("Estimer mes travaux"), "url": "/simulateurs/cout-travaux-materiaux", "icon": "fa fa-calculator"}],
                chips=[{"icon": "fa fa-check-circle", "label": L("Gratuit et sans inscription")},
                       {"icon": "fa fa-clock-o", "label": L("Résultat en 3 minutes")},
                       {"icon": "fa fa-map-marker", "label": L("Adapté à votre région")},
                       {"icon": "fa fa-lock", "label": L("Vos données restent chez vous")}],
                scrollHintLabel="Découvrir Tomoie"),
        cards("Une plateforme, quatre publics", "Pour qui ?", [
            {"icon": "fa fa-home", "color": "blue", "title": "Propriétaires", "description": "Comprendre les besoins de votre logement, comparer les scénarios et préparer le financement.", "url": "/comment-ca-marche"},
            {"icon": "fa fa-wrench", "color": "orange", "title": "Constructeurs & artisans", "description": "Recevoir des demandes qualifiées, chiffrer et suivre vos chantiers.", "url": "/professionnels"},
            {"icon": "fa fa-cubes", "color": "teal", "title": "Fournisseurs", "description": "Valoriser les matériaux adaptés aux régions et aux chantiers.", "url": "/fournisseurs"},
            {"icon": "fa fa-building", "color": "sun", "title": "Aienova Nexus Daimyo", "description": "L'environnement professionnel premium pour les structures de plus grande taille.", "url": "/aienova-nexus-daimyo"}],
            description="Tomoie transforme un projet immobilier en parcours de décision clair, chiffré et accompagné.", columns=4),
        text_image("Votre logement a-t-il vraiment besoin d'une rénovation ?", "Vulnérabilité",
                   "Le simulateur de vulnérabilité énergétique croise votre territoire (zone climatique, altitude, chaleur estivale), votre bâti (époque, isolation, menuiseries, ventilation) et vos usages. Vous obtenez votre carte de vulnérabilité sur quatre axes, une étiquette énergie estimée, un verdict clair — rénovation d'ampleur, ciblée ou simples optimisations — et vos priorités de travaux dans le bon ordre.",
                   "thermal-imaging", "Lancer le diagnostic gratuit", "/simulateurs/vulnerabilite-energetique", "left"),
        text_image("Combien vont coûter vos travaux, et avec quels matériaux ?", "Coûts & matériaux",
                   "Choisissez vos lots de travaux — isolation des combles, des murs, fenêtres, ventilation, pompe à chaleur, solaire — et comparez les matériaux : laine de verre, ouate de cellulose, fibre de bois, PVC, bois-alu... Tomoie calcule les quantités à prévoir, une fourchette de prix ajustée à votre région, les économies attendues et les aides à vérifier.",
                   "building-materials", "Estimer mes travaux", "/simulateurs/cout-travaux-materiaux", "right"),
        steps("Comment ça marche ?", "Parcours", [
            ("Collecter", "Adresse, caractéristiques du bien, architecture et objectifs.", None),
            ("Analyser", "Contexte climatique, vulnérabilités et besoins du logement.", None),
            ("Simuler", "Scénarios techniques, estimations de coûts et gains attendus.", None),
            ("Connecter", "Professionnels qualifiés et catalogue fournisseurs de votre région.", None),
            ("Accompagner", "Dossier de synthèse, échanges et suivi du chantier.", None)],
            layout="timeline", note="Une donnée saisie une fois alimente l'analyse, la simulation, la mise en relation et le suivi.",
            cta=("Découvrir le parcours complet", "/comment-ca-marche")),
        mosaic([("attic-insulation", "Isolation des combles", "/travaux", True),
                ("wall-insulation", "Isolation des murs", "/travaux", False),
                ("window-installation", "Fenêtres", "/travaux", False),
                ("heat-pump", "Pompe à chaleur", "/travaux", False),
                ("solar-panels", "Solaire", "/travaux", False),
                ("new-construction", "Construction neuve", "/construction-neuve", False)]),
        text_image("Les bons professionnels, près de chez vous", "Annuaire",
                   "Constructeurs, entreprises de rénovation, artisans, bureaux d'études et fournisseurs de matériaux : filtrez par région, spécialité et qualification, puis demandez un devis. Chaque fiche affiche ses zones d'intervention, ses spécialités et ses qualifications déclarées.",
                   "contractor-handshake", "Parcourir l'annuaire", "/annuaire", "left"),
        cards("La confiance au cœur de la mise en relation", "Confiance", [
            {"icon": "fa fa-shield", "color": "blue", "title": "Entreprises vérifiées", "description": "Contrôles administratifs et assurances, qualifications pertinentes, références et zones d'intervention."},
            {"icon": "fa fa-file-text-o", "color": "teal", "title": "Matériaux documentés", "description": "Fiches techniques, performances déclarées, certifications et compatibilité avec l'usage."},
            {"icon": "fa fa-lightbulb-o", "color": "orange", "title": "Recommandations explicables", "description": "Chaque solution proposée affiche ses hypothèses et ses limites."}]),
        dict(section("blog", "tomoie-blog-list", title="Conseils & actualités", breadcumbTitle="Blog",
                     description="Guides simples pour comprendre le DPE, choisir ses matériaux, financer ses travaux et construire performant.",
                     limit=3, showFilters=False, cta={"label": L("Tous les articles"), "url": "/blog"}), **{k: L(v) for k, v in BLOG_LIST_COMMON.items()}),
        text_button("Prêt à rendre votre projet plus lisible ?", "Commencer",
                    "En 3 minutes, sachez si votre logement a besoin d'une rénovation d'ampleur et par où commencer.",
                    "Lancer ma simulation", "/simulateurs/vulnerabilite-energetique")
    ], home=True))

pages.append(page("simulators", "/simulateurs", "Simulateurs",
    "Les simulateurs gratuits Tomoie : vulnérabilité énergétique de votre logement et coût des travaux et matériaux.",
    [
        page_start("Simuler avant de s'engager", "Simulateurs", [
            mosaic([("thermal-imaging", "Vulnérabilité énergétique", "/simulateurs/vulnerabilite-energetique", True),
                    ("building-materials", "Coût des travaux & matériaux", "/simulateurs/cout-travaux-materiaux", False),
                    ("architect-plans", "Construction neuve", "/construction-neuve", False)])]),
        cards("Deux outils complémentaires", "Les outils", [
            {"icon": "fa fa-thermometer-half", "color": "orange", "title": "Vulnérabilité énergétique", "description": "Votre logement a-t-il vraiment besoin d'une rénovation plus importante ? Carte de vulnérabilité, étiquette estimée, verdict et priorités.", "url": "/simulateurs/vulnerabilite-energetique"},
            {"icon": "fa fa-calculator", "color": "blue", "title": "Coût des travaux & matériaux", "description": "Lots de travaux, matériaux comparés, quantités, budget régional, économies et aides à vérifier.", "url": "/simulateurs/cout-travaux-materiaux"}],
            columns=2, description="Les deux simulateurs partagent vos réponses : ce que vous saisissez dans l'un pré-remplit l'autre."),
        cards("Les variables prises en compte", "Variables", [
            {"icon": "fa fa-map-marker", "title": "Géolocalisation", "description": "Département, zone climatique RT/RE et indice de prix régional."},
            {"icon": "fa fa-arrows-alt", "title": "Surface", "description": "Surface habitable, niveaux et emprise pour estimer les quantités."},
            {"icon": "fa fa-building-o", "title": "Architecture", "description": "Maison ou appartement, position dans l'immeuble, époque de construction."},
            {"icon": "fa fa-cubes", "title": "Matériaux", "description": "Isolants minéraux, synthétiques ou biosourcés, menuiseries, équipements."},
            {"icon": "fa fa-sun-o", "title": "Climat", "description": "Rigueur hivernale, altitude, risque de surchauffe et d'humidité."},
            {"icon": "fa fa-fire", "title": "Usages", "description": "Énergie de chauffage, âge des équipements, facture, ressenti au quotidien."}],
            note="Les estimations sont des aides à la décision : elles devront être confirmées par les diagnostics, études et devis des professionnels compétents."),
        cta_bar()
    ]))

pages.append(page("vulnerability-simulator", "/simulateurs/vulnerabilite-energetique", "Simulateur de vulnérabilité énergétique",
    "Votre logement a-t-il vraiment besoin d'une rénovation ? Évaluez gratuitement sa vulnérabilité énergétique : climat, bâti, énergie, risques, étiquette estimée et priorités de travaux.",
    [
        page_start("Vulnérabilité énergétique de votre logement", "Simulateur"),
        section("simulator", "tomoie-vulnerability-simulator", title="Votre logement a-t-il vraiment besoin d'une rénovation ?",
                breadcumbTitle="Questionnaire",
                description="Répondez à une quinzaine de questions simples. Tomoie dresse votre carte de vulnérabilité énergétique et vous dit si une rénovation d'ampleur est justifiée — et par quoi commencer.",
                labels=VULNERABILITY_LABELS, costSimulatorUrl="/simulateurs/cout-travaux-materiaux", directoryUrl="/annuaire"),
        cards("La carte de vulnérabilité : le socle de l'intelligence Tomoie", "Méthode", [
            {"icon": "fa fa-globe", "color": "blue", "title": "Climat & territoire", "description": "Zone climatique, températures, humidité, altitude et exposition à la chaleur estivale."},
            {"icon": "fa fa-home", "color": "cyan", "title": "Bâti & enveloppe", "description": "Époque, typologie, isolation de la toiture, des murs et du plancher, menuiseries."},
            {"icon": "fa fa-bolt", "color": "sun", "title": "Usages & énergie", "description": "Énergie de chauffage, âge du système, consommation et émissions estimées."},
            {"icon": "fa fa-exclamation-triangle", "color": "orange", "title": "Exposition aux risques", "description": "Humidité, surchauffe estivale et poids de la facture énergétique."}],
            columns=4, note="Une lecture territoriale pour prioriser les travaux — sans jamais étiqueter un ménage."),
        cta_bar("Vous connaissez vos priorités ? Chiffrez maintenant vos travaux et vos matériaux.", "Estimer mes travaux", "/simulateurs/cout-travaux-materiaux")
    ]))

pages.append(page("cost-simulator", "/simulateurs/cout-travaux-materiaux", "Simulateur de coûts des travaux et matériaux",
    "Estimez le coût de vos travaux de rénovation énergétique et les matériaux nécessaires : isolation, fenêtres, VMC, pompe à chaleur, solaire, avec prix régionaux et économies attendues.",
    [
        page_start("Coût des travaux & matériaux", "Simulateur"),
        section("simulator", "tomoie-cost-simulator", title="Combien vont coûter vos travaux ?", breadcumbTitle="Estimation",
                description="Sélectionnez vos lots de travaux, comparez les matériaux et obtenez une fourchette de budget adaptée à votre région, les quantités à prévoir et les économies attendues.",
                labels=COST_LABELS, directoryUrl="/annuaire", vulnerabilityUrl="/simulateurs/vulnerabilite-energetique"),
        cta_bar("Votre budget est prêt : trouvez les artisans et fournisseurs de votre région.", "Voir l'annuaire", "/annuaire")
    ]))

pages.append(page("works", "/travaux", "Rénovation énergétique",
    "Isolation des combles et des murs, fenêtres, ventilation, pompe à chaleur, solaire, rénovation d'ampleur : les solutions de rénovation énergétique et leur ordre logique.",
    [
        page_start("Rénovation énergétique : les solutions", "Rénovation", [
            mosaic([("attic-insulation", "Isolation", "isolation", True), ("window-installation", "Menuiseries", "menuiseries", False),
                    ("ventilation", "Ventilation", "ventilation", False), ("heat-pump", "Chauffage", "chauffage", False),
                    ("solar-panels", "Solaire", "solaire", False), ("renovation-worker", "Rénovation d'ampleur", "ampleur", False)])]),
        text_image("Isolation : toiture, murs et plancher", "Isolation",
                   "L'enveloppe est la priorité : la toiture concentre 25 à 30 % des déperditions d'une maison non isolée, les murs 20 à 25 % et le plancher bas 7 à 10 %. Soufflage en combles perdus, isolation des murs par l'extérieur ou par l'intérieur, isolation sous dalle : chaque technique a ses matériaux, ses coûts et ses contraintes.",
                   "attic-insulation", "Chiffrer mon isolation", "/simulateurs/cout-travaux-materiaux", "left", "isolation"),
        text_image("Menuiseries : fenêtres et portes", "Menuiseries",
                   "Remplacer un simple vitrage ou un double vitrage ancien supprime l'effet de paroi froide et réduit les infiltrations. PVC, aluminium à rupture de pont thermique, bois ou mixte bois-alu : le choix dépend du budget, de l'esthétique et des règles d'urbanisme.",
                   "window-installation", "Comparer les menuiseries", "/simulateurs/cout-travaux-materiaux", "right", "menuiseries"),
        text_image("Ventilation : l'indispensable compagnon de l'isolation", "Ventilation",
                   "Un logement mieux isolé est plus étanche : sans ventilation adaptée, l'humidité s'accumule. VMC simple flux hygroréglable ou double flux avec récupération de chaleur : la ventilation protège le bâti et la qualité de l'air intérieur.",
                   "ventilation", "Évaluer mon risque d'humidité", "/simulateurs/vulnerabilite-energetique", "left", "ventilation"),
        text_image("Chauffage et eau chaude : en dernier, mais bien dimensionnés", "Chauffage",
                   "Pompe à chaleur air/eau, chaudière ou poêle à granulés, chauffe-eau thermodynamique : un équipement choisi après l'isolation est plus petit, moins cher et plus efficace. Sortir du fioul et des convecteurs anciens est souvent le levier le plus fort sur la facture et les émissions.",
                   "heat-pump", "Estimer un nouveau chauffage", "/simulateurs/cout-travaux-materiaux", "right", "chauffage"),
        text_image("Solaire : produire une partie de son énergie", "Solaire",
                   "Panneaux photovoltaïques en autoconsommation ou chauffe-eau solaire : leur intérêt dépend de l'ensoleillement local, de l'orientation et de l'inclinaison du toit. Tomoie intègre votre zone climatique pour estimer leur pertinence.",
                   "solar-panels", "Simuler une installation solaire", "/simulateurs/cout-travaux-materiaux", "left", "solaire"),
        text_image("Rénovation d'ampleur : tout traiter de façon cohérente", "Ampleur",
                   "Lorsque le logement cumule les faiblesses (étiquette F ou G, toiture et murs non isolés, chauffage ancien), une rénovation d'ampleur coordonnée permet de gagner plusieurs classes d'un coup et d'éviter les travaux incohérents. Le simulateur de vulnérabilité vous dit si c'est votre cas.",
                   "renovation-worker", "Mon logement en a-t-il besoin ?", "/simulateurs/vulnerabilite-energetique", "right", "ampleur"),
        cta_bar()
    ]))

pages.append(page("new-build", "/construction-neuve", "Construction neuve",
    "Construire une maison neuve performante : terrain, climat local, orientation, architecture, matériaux et systèmes énergétiques, RE2020.",
    [
        page_start("Construction neuve performante", "Construction neuve", [
            mosaic([("new-construction", "Votre projet", "projet", True), ("architect-plans", "Conception", "conception", False),
                    ("eco-house", "Matériaux", "materiaux", False), ("lumber-yard", "Fournisseurs", "/fournisseurs", False)])]),
        text_image("Partir d'un terrain et d'un programme", "Votre projet",
                   "Tomoie part de votre terrain et de votre programme : climat local, orientation, ensoleillement, contraintes du site. Ces données orientent dès l'esquisse l'architecture, l'enveloppe, les matériaux et les systèmes énergétiques — et préparent les échanges avec votre constructeur.",
                   "new-construction", "Parler de mon projet", "/contact", "left", "projet"),
        steps("De l'idée à la remise des clés", "Conception", [
            ("Décrire le terrain", "Adresse, surface, orientation, pente, contraintes d'urbanisme.", None),
            ("Définir le programme", "Surface, nombre de pièces, niveaux, budget cible.", None),
            ("Simuler l'enveloppe", "Climat local, compacité, isolation, apports solaires et confort d'été.", None),
            ("Choisir matériaux et systèmes", "Bois, biosourcés, bétons bas carbone ; pompe à chaleur, solaire.", None),
            ("Consulter les constructeurs", "Demandes qualifiées auprès de constructeurs de votre région.", None),
            ("Suivre le chantier", "Jalons, échanges, photos et documents au même endroit.", None)]),
        text_image("RE2020 : carbone, énergie et confort d'été", "Matériaux",
                   "La réglementation environnementale impose de limiter le besoin bioclimatique, la consommation d'énergie primaire, l'impact carbone des matériaux et des énergies, et l'inconfort d'été. Les fournisseurs référencés sur Tomoie documentent leurs produits pour vous aider à faire les bons choix.",
                   "eco-house", "Lire notre guide RE2020", "/blog/construire-neuf-re2020", "right", "materiaux"),
        cta_bar("Un projet de construction ? Trouvez les constructeurs de votre région.", "Voir les constructeurs", "/annuaire?type=builder")
    ]))

pages.append(page("how-it-works", "/comment-ca-marche", "Comment ça marche",
    "Le parcours Tomoie pour les propriétaires : créer son projet, décrire le bien, obtenir son analyse, comparer les scénarios, préparer le financement, choisir et suivre.",
    [
        page_start("Comment ça marche ?", "Parcours"),
        steps("Votre parcours de propriétaire", "Propriétaires", [
            ("Créer son projet", "Adresse ou terrain, rénovation ou construction.", None),
            ("Décrire le bien", "Surface, année, plans et photos, équipements et confort.", None),
            ("Obtenir son analyse", "Carte de vulnérabilité et premiers points de vigilance.", None),
            ("Comparer les scénarios", "Matériaux, lots de travaux, coûts et performances estimées.", None),
            ("Préparer le financement", "Dossier de synthèse, devis, aides à vérifier et prêt bancaire.", None),
            ("Choisir & suivre", "Mise en relation, validation du devis et suivi des étapes du chantier.", None)],
            note="Vous gardez une vision claire : où en est le projet, quelles décisions restent à prendre et quels documents sont disponibles.",
            cta=("Commencer par la simulation", "/simulateurs/vulnerabilite-energetique")),
        cards("Ce que Tomoie résout", "Le problème", [
            {"icon": "fa fa-stethoscope", "color": "blue", "title": "Diagnostic", "description": "Les besoins énergétiques et les contraintes du bâtiment sont parfois difficiles à comprendre."},
            {"icon": "fa fa-cogs", "color": "cyan", "title": "Choix techniques", "description": "Matériaux, isolation, ventilation et équipements doivent être cohérents avec le bâti et le climat."},
            {"icon": "fa fa-eur", "color": "sun", "title": "Budget & financement", "description": "Les coûts sont variables et le dossier de financement demande des éléments structurés."},
            {"icon": "fa fa-users", "color": "orange", "title": "Mise en œuvre", "description": "Trouver des entreprises fiables, coordonner les intervenants et suivre le chantier est exigeant."}],
            columns=4, note="Tomoie rassemble ces étapes dans un même parcours, de la première simulation au suivi des travaux."),
        text_image("Un dossier prêt pour votre banque et vos aides", "Financement",
                   "Simulation, scénarios comparés, devis et hypothèses retenues sont réunis dans un dossier de synthèse structuré : de quoi faciliter vos échanges avec votre conseiller France Rénov', votre banque et les professionnels.",
                   "loan-documents", "Lire le guide du financement", "/blog/financer-sa-renovation-aides", "left"),
        cta_bar()
    ]))

pages.append(page("directory", "/annuaire", "Annuaire des professionnels",
    "Annuaire des constructeurs, entreprises de rénovation, artisans du bâtiment, bureaux d'études et fournisseurs de matériaux par région.",
    [
        page_start("Annuaire des professionnels du bâtiment", "Annuaire"),
        section("directory", "tomoie-pro-directory", title="Trouvez les bons professionnels, région par région", breadcumbTitle="Recherche",
                description="Constructeurs, entreprises de rénovation, artisans, bureaux d'études et fournisseurs de matériaux : filtrez par région, spécialité et qualification déclarée.",
                labels=DIRECTORY_LABELS, quoteUrl="/contact", joinUrl="/devenir-partenaire"),
        cards("Comment les professionnels seront référencés", "Référencement", [
            {"icon": "fa fa-id-card-o", "color": "blue", "title": "Contrôles administratifs", "description": "Existence légale, assurances obligatoires (dont décennale) et attestations à jour."},
            {"icon": "fa fa-certificate", "color": "teal", "title": "Qualifications", "description": "Vérification des qualifications déclarées (RGE notamment) et de leur domaine."},
            {"icon": "fa fa-comments-o", "color": "orange", "title": "Retours clients", "description": "Avis vérifiés après chantier, suivi des litiges et taux de réponse."}],
            note="Le référencement ne vaut pas garantie absolue : critères et contrôles seront publiés dans une politique de transparence."),
        cta_bar()
    ]))

pages.append(page("professionals", "/professionnels", "Constructeurs & artisans",
    "Espace professionnel Tomoie pour les constructeurs, artisans et entreprises de rénovation : demandes qualifiées, chiffrage, fournisseurs et pilotage de chantier.",
    [
        page_start("Constructeurs, artisans & entreprises de rénovation", "Professionnels", [
            mosaic([("craftsman", "Votre parcours", "parcours", True), ("project-planning", "Nos offres", "offres", False),
                    ("team-meeting", "Nexus Daimyo", "/aienova-nexus-daimyo", False)])]),
        dict(steps("Votre parcours professionnel", "Parcours", [
            ("Créer son espace pro", "Profil entreprise, zones d'intervention, spécialités et références.", None),
            ("Définir ses critères", "Types de chantiers, taille, lots techniques et rayon géographique.", None),
            ("Recevoir des projets", "Demandes qualifiées avec données utiles et niveau d'avancement.", None),
            ("Étudier & chiffrer", "Consulter les simulations, demander les pièces et proposer un devis.", None),
            ("Mobiliser les fournisseurs", "Identifier matériaux, disponibilités et partenaires régionaux.", None),
            ("Piloter le chantier", "Planning, échanges, jalons, photos, documents et suivi à distance.", None)]), sectionKey="parcours"),
        dict(section("grid", "tomoie-grid-packs", title="Des offres adaptées à la taille de votre entreprise", breadcumbTitle="Offres",
                     description="Tarifs de lancement indicatifs, en cours de validation avec nos premiers partenaires.",
                     packs=[
                         {"tier": "discovery", "name": L("Découverte"), "tagline": L("Pour tester Tomoie"), "promo": L("Gratuit"), "freePrice": L("0 €"),
                          "features": [L("Fiche dans l'annuaire"), L("3 demandes de projets par mois"), L("Accès aux simulations des clients")]},
                         {"tier": "basic", "name": L("Artisan"), "tagline": L("Indépendants et TPE"), "promo": L("3 mois offerts au lancement"),
                          "price": {"committed": L("39 € HT/mois"), "flexible": L("49 € HT/mois")},
                          "features": [L("Demandes de projets illimitées"), L("Devis et suivi de chantier"), L("Catalogue fournisseurs régional"), L("1 utilisateur")]},
                         {"tier": "standard", "name": L("Entreprise"), "tagline": L("PME de la rénovation et de la construction"), "promo": L("Le plus complet"),
                          "price": {"committed": L("119 € HT/mois"), "flexible": L("149 € HT/mois")},
                          "features": [L("Tout le pack Artisan"), L("Jusqu'à 10 utilisateurs"), L("Multi-chantiers et planning"), L("Mise en avant régionale transparente")]},
                         {"tier": "premium", "name": L("Aienova Nexus Daimyo"), "tagline": L("Grandes structures et réseaux"), "promo": L("Premium"),
                          "price": {"committed": L("Sur devis")},
                          "features": [L("Gestion multi-utilisateurs et multi-agences"), L("Portefeuille de projets"), L("Coordination élargie"), L("Accompagnement dédié")]}],
                     cta={"label": L("Devenir partenaire"), "url": "/devenir-partenaire"}), sectionKey="offres"),
        text_image("Des demandes mieux documentées", "Demandes qualifiées",
                   "Chaque demande transmise contient les données utiles au chiffrage : caractéristiques du bien, carte de vulnérabilité, scénarios simulés, budget visé et niveau d'avancement. Moins de déplacements inutiles, des devis plus justes.",
                   "architect-plans", "Rejoindre le réseau", "/devenir-partenaire", "left"),
        cta_bar("Développez votre activité avec des projets qualifiés près de chez vous.", "Devenir partenaire", "/devenir-partenaire")
    ]))

pages.append(page("suppliers", "/fournisseurs", "Fournisseurs de matériaux",
    "Fournisseurs de matériaux : référencez votre entreprise, structurez votre catalogue et soyez recommandé selon le climat, le bâti et les scénarios de travaux.",
    [
        page_start("Fournisseurs de matériaux", "Fournisseurs"),
        steps("Votre parcours fournisseur", "Parcours", [
            ("Référencer l'entreprise", "Coordonnées, zones desservies, catégories et contacts.", None),
            ("Structurer le catalogue", "Fiches techniques, usages, performances, certifications et conditionnements.", None),
            ("Associer les régions", "Disponibilités, dépôts, délais et contraintes logistiques.", None),
            ("Être recommandé", "Produits proposés selon climat, bâti et scénario de travaux.", None),
            ("Recevoir des demandes", "Demandes de prix et informations transmises par les professionnels.", None),
            ("Suivre la relation", "Mises à jour du catalogue, commandes ou demandes et retours terrain.", None)],
            note="Objectif : construire progressivement un catalogue régional utile aux professionnels, plutôt qu'un simple annuaire de produits."),
        text_image("Des produits visibles au bon moment", "Visibilité",
                   "Quand un propriétaire simule une isolation en fibre de bois en zone H2c ou qu'un artisan prépare un chantier de pompe à chaleur en Alsace, Tomoie met en avant les produits documentés disponibles dans la région. Une vitrine technique et territoriale, sous des règles de mise en avant transparentes.",
                   "lumber-yard", "Référencer mon catalogue", "/devenir-partenaire", "right"),
        cta_bar("Rendez vos matériaux visibles auprès des professionnels de votre région.", "Devenir fournisseur partenaire", "/devenir-partenaire")
    ]))

pages.append(page("daimyo", "/aienova-nexus-daimyo", "Aienova Nexus Daimyo",
    "Aienova Nexus Daimyo, le cockpit premium des professionnels du bâtiment : gestion multi-utilisateurs, portefeuille de projets et coordination élargie, intégré à Tomoie.",
    [
        page_start("Aienova Nexus Daimyo : le cockpit premium des professionnels", "Daimyo"),
        cards("Tomoie et Daimyo, une continuité", "Positionnement", [
            {"icon": "fa fa-home", "color": "teal", "title": "Tomoie", "description": "Le parcours sectoriel : simulation, carte de vulnérabilité, projets clients, réseau d'entreprises et catalogue matériaux."},
            {"icon": "fa fa-building", "color": "orange", "title": "Nexus Daimyo", "description": "La version premium de Nexus pour les structures de plus grande taille : espace de travail professionnel et outils de gestion adaptés à une organisation élargie."},
            {"icon": "fa fa-link", "color": "blue", "title": "L'ensemble", "description": "Une continuité entre acquisition des projets, traitement opérationnel, collaboration et suivi."}],
            description="Tomoie porte l'expérience métier dédiée à l'habitat ; Daimyo apporte l'environnement numérique professionnel pour les organisations qui gèrent une activité plus structurée.",
            note="Daimyo est la couche professionnelle premium de Tomoie — pas une seconde plateforme concurrente."),
        text_image("Pensé pour les structures qui grandissent", "Fonctionnalités",
                   "Plusieurs agences, plusieurs équipes, des dizaines de chantiers en parallèle : Daimyo centralise le portefeuille de projets, les droits des utilisateurs et la coordination avec les sous-traitants et fournisseurs. Les fonctions exactes sont en cours de cadrage avec nos premiers partenaires.",
                   "team-meeting", "Échanger avec l'équipe", "/contact", "left"),
        cta_bar("Votre structure gère un volume important de chantiers ?", "Demander une présentation", "/contact")
    ]))

pages.append(page("about", "/a-propos", "À propos",
    "Tomoie rend la rénovation et la construction plus lisibles : vision, modèle de plateforme, principes de confiance et feuille de route.",
    [
        page_start("Rendre la rénovation et la construction plus lisibles", "À propos"),
        text_image("Notre vision", "Vision",
                   "Comment rénover ou construire un habitat performant sans multiplier les démarches, les approximations et les intermédiaires ? Tomoie transforme un projet immobilier en parcours de décision clair, chiffré et accompagné : de la donnée territoriale au chantier, une même plateforme pour mieux décider, mieux connecter et mieux suivre.",
                   "france-landscape", "Découvrir le parcours", "/comment-ca-marche", "left"),
        cards("Un écosystème à trois faces", "Modèle", [
            {"icon": "fa fa-user", "color": "blue", "title": "Clients particuliers", "description": "Un point d'entrée pour comprendre le besoin, construire un scénario et trouver les bons interlocuteurs."},
            {"icon": "fa fa-wrench", "color": "orange", "title": "Professionnels", "description": "Des opportunités de projets mieux documentées, un espace de collaboration et des outils adaptés à la taille de l'entreprise."},
            {"icon": "fa fa-cubes", "color": "teal", "title": "Fournisseurs", "description": "Une vitrine technique et territoriale pour rendre les bons produits visibles au bon moment."}]),
        cards("Les fondations que nous sécurisons", "Principes", [
            {"icon": "fa fa-database", "color": "blue", "title": "Données fiables", "description": "Sources, fraîcheur, granularité territoriale, traçabilité et droit de réutilisation."},
            {"icon": "fa fa-balance-scale", "color": "orange", "title": "Responsabilité", "description": "Transparence sur les hypothèses, limites des simulations et validation par des experts."},
            {"icon": "fa fa-lock", "color": "teal", "title": "Confiance & RGPD", "description": "Consentement, minimisation, sécurité, gestion des accès et protection des données des biens."}],
            note="Les estimations affichent toujours une fourchette, une date, un périmètre et les hypothèses retenues."),
        steps("Déploiement progressif : prouver la valeur avant d'élargir", "Feuille de route", [
            ("Cadrer & prototyper", "Parcours propriétaires, première simulation, modèle de carte de vulnérabilité et premiers partenaires.", "Phase 1"),
            ("Pilote France", "Tester sur des territoires ciblés ; intégrer un premier réseau de constructeurs et fournisseurs.", "Phase 2"),
            ("Industrialiser", "Renforcer le moteur de simulation, les outils de suivi et l'intégration avec Nexus Daimyo.", "Phase 3"),
            ("Étendre en Europe", "Adapter les données, référentiels, règles d'aides et contenus à chaque marché.", "Phase 4")],
            layout="timeline", note="France en priorité, puis extension européenne une fois les données, partenaires et processus validés."),
        cards("Mesurer la qualité du parcours, pas seulement le trafic", "Pilotage", [
            {"icon": "fa fa-line-chart", "title": "Acquisition", "description": "Visites qualifiées, coût par lead, taux de démarrage de simulation."},
            {"icon": "fa fa-folder-open-o", "title": "Projet", "description": "Taux de complétion, dossiers finalisés, scénarios consultés."},
            {"icon": "fa fa-handshake-o", "title": "Mise en relation", "description": "Demandes transmises, délai de réponse, devis reçus."},
            {"icon": "fa fa-star-o", "title": "Qualité", "description": "Satisfaction, litiges, taux de vérification des professionnels."},
            {"icon": "fa fa-calendar-check-o", "title": "Chantier", "description": "Jalons tenus, avancement déclaré, documents et photos déposés."},
            {"icon": "fa fa-sitemap", "title": "Écosystème", "description": "Fournisseurs actifs, fiches à jour, taux de consultation catalogue."}],
            note="Revue hebdomadaire des signaux et boucle mensuelle : mesurer → analyser → tester → ajuster."),
        text_button("Construisons Tomoie ensemble", "Rejoindre",
                    "Professionnel, fournisseur, collectivité ou partenaire financier : parlons de votre territoire.",
                    "Nous contacter", "/contact")
    ]))

pages.append(page("blog", "/blog", "Blog & conseils",
    "Guides et actualités de la rénovation énergétique et de la construction : DPE, isolation, pompe à chaleur, matériaux, aides et RE2020.",
    [
        page_start("Blog & conseils", "Blog"),
        dict(section("blog", "tomoie-blog-list", title="Comprendre pour mieux décider", breadcumbTitle="Articles",
                     description="Des guides simples et sourcés : lecture du diagnostic, choix des matériaux, coût des travaux, financement et réglementation.",
                     showFilters=True), **{k: L(v) for k, v in BLOG_LIST_COMMON.items()}),
        cta_bar()
    ]))

for post in BLOG["posts"]:
    pages.append(page(f"blog-{post['slug']}", post["url"], post["title"]["fr"], post["excerpt"]["fr"], [
        page_start(post["title"]["fr"], "Article", [article(post["slug"], f"blog/{post['slug']}")]),
        cta_bar()
    ]))

pages.append(page("partner", "/devenir-partenaire", "Devenir partenaire",
    "Artisans, constructeurs, bureaux d'études et fournisseurs : rejoignez le réseau Tomoie.",
    [
        page_start("Devenir partenaire Tomoie", "Partenariat", [
            section("form", "tomoie-partnership-form", title="Présentez votre entreprise",
                    description="Artisan, entreprise de rénovation, constructeur, bureau d'études ou fournisseur : présentez votre activité et réservez un échange avec notre équipe.",
                    labels=labels({"lastName": "Nom", "firstName": "Prénom", "email": "Email", "phone": "Téléphone", "companyName": "Raison sociale",
                                   "registrationNumber": "SIRET", "country": "Pays", "postalAddress": "Adresse postale", "companySize": "Taille de l'entreprise",
                                   "sector": "Activité principale", "presentation": "Présentez votre entreprise (spécialités, zones d'intervention, qualifications, références)",
                                   "presentationHint": "200 caractères minimum", "videoTool": "Outil de visioconférence", "submit": "Envoyer ma candidature",
                                   "submitting": "Envoi en cours...", "errorMessage": "Une erreur est survenue, veuillez réessayer.",
                                   "validationError": "Merci de sélectionner un créneau et de rédiger une présentation d'au moins 200 caractères.",
                                   "confirmationTitle": "Candidature envoyée !", "confirmationMessage": "Merci ! Notre équipe partenariats vous contactera pour confirmer le rendez-vous.",
                                   "confirmationClose": "Fermer"}),
                    companySizeOptions=options([("individual", "Entrepreneur individuel"), ("small", "2 à 10 salariés"), ("medium", "11 à 50 salariés"), ("large", "Plus de 50 salariés")]),
                    sectorOptions=options([("artisan", "Artisan du bâtiment"), ("renovation-company", "Entreprise de rénovation"), ("builder", "Constructeur de maisons"),
                                           ("design-office", "Bureau d'études / auditeur"), ("supplier", "Fournisseur de matériaux"), ("other", "Autre")]),
                    videoTools=VIDEO_TOOLS,
                    children=[calendar("Choisissez un créneau pour votre échange de présentation.")])]),
    ]))

pages.append(page("contact", "/contact", "Contact",
    "Contactez l'équipe Tomoie pour votre projet de rénovation ou de construction, une demande de devis ou un partenariat.",
    [
        page_start("Contactez l'équipe Tomoie", "Contact", [
            section("form", "tomoie-contact-form-complete", title="Un projet, une question ?",
                    description="Décrivez votre projet : nous vous orientons vers les bons outils ou les bons professionnels. Cochez la case pour planifier un échange en visioconférence.",
                    labels=labels({"lastName": "Nom", "firstName": "Prénom", "email": "Email", "phone": "Téléphone", "sector": "Vous êtes",
                                   "subject": "Objet", "videoCall": "Souhaitez-vous échanger en visioconférence ?", "message": "Votre message",
                                   "videoTool": "Outil de visioconférence", "submit": "Envoyer", "submitting": "Envoi en cours...",
                                   "errorMessage": "Une erreur est survenue, veuillez réessayer.", "confirmationTitle": "Message envoyé !",
                                   "confirmationMessage": "Merci, votre message a bien été reçu. Nous vous répondrons rapidement.", "confirmationClose": "Fermer"}),
                    sectorOptions=options([("owner", "Propriétaire / futur propriétaire"), ("landlord", "Propriétaire bailleur"), ("professional", "Professionnel du bâtiment"),
                                           ("supplier", "Fournisseur"), ("public", "Collectivité / organisme"), ("other", "Autre")]),
                    subjectOptions=options([("renovation", "Projet de rénovation"), ("new-build", "Projet de construction"), ("quote", "Demande de devis à un professionnel"),
                                            ("simulator", "Question sur un simulateur"), ("partnership", "Partenariat"), ("daimyo", "Aienova Nexus Daimyo"), ("other", "Autre")]),
                    videoTools=VIDEO_TOOLS,
                    children=[calendar("Cochez la case ci-dessus pour choisir un créneau de visioconférence.")])])
    ]))

pages.append(page("faq", "/faq", "FAQ",
    "Questions fréquentes sur Tomoie : simulateurs, vulnérabilité énergétique, aides, annuaire, espace professionnel et fournisseurs.",
    [
        page_start("Questions fréquentes", "FAQ", [
            section("list", "tomoie-list-faq", title="Foire aux questions",
                    description="Les réponses aux questions les plus fréquentes. Utilisez la recherche ou filtrez par profil.",
                    searchPlaceholder="Rechercher une question...", allLabel="Toutes",
                    categories=[{"key": "particuliers", "label": L("Particuliers"), "color": "#1d7cf2"},
                                {"key": "simulateurs", "label": L("Simulateurs"), "color": "#f97316"},
                                {"key": "professionnels", "label": L("Professionnels"), "color": "#0d9488"},
                                {"key": "fournisseurs", "label": L("Fournisseurs"), "color": "#eab308"}],
                    noResultsLabel="Aucune question ne correspond à votre recherche.")]),
        cta_bar()
    ]))

for slug, url, title, folder, description in [
    ("legal-notice", "/mentions-legales", "Mentions légales", "legal-notice", "Mentions légales du site Tomoie : éditeur, hébergement, propriété intellectuelle."),
    ("privacy-policy", "/politique-de-confidentialite", "Politique de confidentialité", "privacy-policy", "Comment Tomoie protège vos données personnelles et celles de votre logement."),
    ("general-terms", "/conditions-generales", "Conditions générales d'utilisation", "general-terms", "Conditions générales d'utilisation du site et des simulateurs Tomoie.")]:
    pages.append(page(slug, url, title, description, [page_start(title, title, [article(slug, folder)])]))

with open(OUT, "w", encoding="utf-8") as handle:
    json.dump(pages, handle, ensure_ascii=False, indent=2)
    handle.write("\n")

print(f"{len(pages)} pages written to {OUT}")
