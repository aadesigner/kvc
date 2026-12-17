/**
 * Authentic DE / FR / BG SEO entries for seo-data.json — mirrors add-pl-seo-data.mjs.
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const seoPath = path.join(__dirname, "../src/lib/seo-data.json");
const seoData = JSON.parse(fs.readFileSync(seoPath, "utf8"));

const DE = {
    home: {
      title: "Kilometerstand prüfen — Unfälle & Totalschaden | koreavincheck.com",
      description:
        "Sofortiger VIN-Check: echten Kilometerstand prüfen, Unfallhistorie und Totalschaden-Einträge für jedes Auto aufdecken.",
    },
    pricing: {
      title: "Preise — Fahrzeughistorie & VIN-Bericht | koreavincheck.com",
      description:
        "Ein günstiger VIN-Bericht: Kilometerstand, Unfälle, Totalschaden und Diebstahl. Sofortige Lieferung. Kein Abo.",
    },
  auth: {
    title: "Anmelden — koreavincheck.com",
    description:
      "Melden Sie sich an oder erstellen Sie ein kostenloses Konto für sofortige VIN-Checks und Zugriff auf Fahrzeughistorien.",
  },
  dashboard: {
    title: "Meine Berichte — VIN-Historie | koreavincheck.com",
    description: "Ihre Fahrzeughistorienberichte ansehen und neue VIN-Checks durchführen.",
  },
  vin_result: {
    title: "VIN-Historienbericht — koreavincheck.com",
    description:
      "Vollständiger Fahrzeughistorienbericht: Kilometerstand, Unfälle, Halter, Versicherung und Auktionen. Sofortiger Zugriff nach Kauf.",
  },
  country_usa: {
    title: "USA-Importe — VIN-Check, Kilometerstand & Unfallhistorie | koreavincheck.com",
    description:
      "US-Importe per VIN prüfen: Kilometerstand, Unfälle, Totalschaden, Diebstahl und Auktionen. Sofortbericht auf koreavincheck.com.",
  },
  country_korea: {
    title: "Korea-Importe — VIN-Check & Fahrzeughistorie | koreavincheck.com",
    description:
      "Koreanisches Importfahrzeug per VIN prüfen: Kilometerstand, Unfälle, Export und Auktionen. Vollständiger Historienbericht auf koreavincheck.com.",
  },
  country_canada: {
    title: "Kanada-Importe — VIN-Check & Fahrzeughistorie | koreavincheck.com",
    description:
      "Kanadische Fahrzeuge per VIN prüfen: Kilometerstand, Unfälle, Totalschaden und Diebstahl. Sofortbericht auf koreavincheck.com.",
  },
  free_decoder: {
    title: "Kostenloser VIN-Decoder — VIN-Nummer dekodieren | koreavincheck.com",
    description:
      "Kostenloser VIN-Decoder: Baujahr, Marke, Modell und Ausstattung. VIN prüfen und vollständigen Historienbericht auf koreavincheck.com bestellen.",
  },
  how_it_works: {
    title: "So funktioniert's — VIN-Check Schritt für Schritt | koreavincheck.com",
    description:
      "VIN eingeben, sicher bezahlen und in Sekunden den vollständigen Historienbericht erhalten. Kilometerstand, Unfälle, Totalschaden und mehr.",
  },
  faq: {
    title: "FAQ — VIN-Check & Historienberichte | koreavincheck.com",
    description:
      "Antworten zu VIN-Checks, Kilometerstand, Unfällen, Totalschaden, Zahlung und Fahrzeughistorienberichten auf koreavincheck.com.",
  },
  terms: {
    title: "Nutzungsbedingungen — koreavincheck.com",
    description: "Nutzungsbedingungen für koreavincheck.com und VIN-Historienberichte.",
  },
  privacy: {
    title: "Datenschutz — koreavincheck.com",
    description: "Wie koreavincheck.com Ihre personenbezogenen Daten erhebt, nutzt und schützt.",
  },
  not_found: {
    title: "Seite nicht gefunden — koreavincheck.com",
    description: "Die angeforderte Seite existiert nicht. Zurück zu koreavincheck.com für Ihren VIN-Check.",
  },
  sign_up: {
    title: "Registrieren — koreavincheck.com",
    description:
      "Kostenloses koreavincheck-Konto erstellen, um VIN-Berichte zu speichern und schneller Fahrzeughistorien zu prüfen.",
  },
  checkout: {
    title: "Kasse — VIN-Bericht | koreavincheck.com",
    description: "Sichere Zahlung für Ihren VIN-Historienbericht. Sofortiger Zugriff nach Bestätigung.",
  },
  purchases: {
    title: "Käufe — koreavincheck.com",
    description: "Übersicht Ihrer VIN-Berichtkäufe und Zugriff auf frühere Berichte.",
  },
  forgot_password: {
    title: "Passwort vergessen — koreavincheck.com",
    description: "Passwort für Ihr koreavincheck-Konto zurücksetzen und wieder Zugriff auf VIN-Berichte erhalten.",
  },
  reset_password: {
    title: "Passwort zurücksetzen — koreavincheck.com",
    description: "Neues Passwort für Ihr koreavincheck-Konto festlegen.",
  },
};

const FR = {
  home: {
    title: "Vérifier le kilométrage — accidents & épave | koreavincheck.com",
    description:
      "Contrôle VIN instantané : vérifiez le kilométrage réel, l'historique des accidents et le statut épave de tout véhicule.",
  },
  pricing: {
    title: "Tarifs — rapports historique VIN | koreavincheck.com",
    description:
      "Un rapport VIN abordable : kilométrage, accidents, statut épave et vol. Livraison instantanée. Sans abonnement.",
  },
  auth: {
    title: "Connexion — koreavincheck.com",
    description:
      "Connectez-vous ou créez un compte gratuit pour des contrôles VIN instantanés et l'accès aux rapports d'historique.",
  },
  dashboard: {
    title: "Mes rapports — historique VIN | koreavincheck.com",
    description: "Consultez vos rapports d'historique véhicule et lancez de nouveaux contrôles VIN.",
  },
  vin_result: {
    title: "Rapport historique VIN — koreavincheck.com",
    description:
      "Rapport complet : kilométrage, accidents, propriétaires, assurance et enchères. Accès instantané après achat.",
  },
  country_usa: {
    title: "Voitures des USA — contrôle VIN, kilométrage et accidents | koreavincheck.com",
    description:
      "Vérifiez l'historique d'un import USA par VIN : kilométrage, accidents, épave, vol et enchères. Rapport instantané sur koreavincheck.com.",
  },
  country_korea: {
    title: "Voitures de Corée — contrôle VIN et historique | koreavincheck.com",
    description:
      "Vérifiez un import coréen par VIN : kilométrage, accidents, export et enchères. Rapport complet sur koreavincheck.com.",
  },
  country_canada: {
    title: "Voitures du Canada — contrôle VIN et historique | koreavincheck.com",
    description:
      "Vérifiez un véhicule canadien par VIN : kilométrage, accidents, épave et vol. Rapport instantané sur koreavincheck.com.",
  },
  free_decoder: {
    title: "Décodeur VIN gratuit — décoder un numéro VIN | koreavincheck.com",
    description:
      "Décodeur VIN gratuit : année, marque, modèle et équipement. Vérifiez le VIN et commandez le rapport complet sur koreavincheck.com.",
  },
  how_it_works: {
    title: "Comment ça marche — contrôle VIN étape par étape | koreavincheck.com",
    description:
      "Saisissez le VIN, payez en toute sécurité et recevez le rapport complet en quelques secondes. Kilométrage, accidents, épave et plus.",
  },
  faq: {
    title: "FAQ — contrôle VIN et rapports historique | koreavincheck.com",
    description:
      "Réponses sur les contrôles VIN, le kilométrage, les accidents, le statut épave, les paiements et les rapports sur koreavincheck.com.",
  },
  terms: {
    title: "Conditions d'utilisation — koreavincheck.com",
    description: "Conditions d'utilisation de koreavincheck.com et des rapports historique VIN.",
  },
  privacy: {
    title: "Confidentialité — koreavincheck.com",
    description: "Comment koreavincheck.com collecte, utilise et protège vos données personnelles.",
  },
  not_found: {
    title: "Page introuvable — koreavincheck.com",
    description: "La page demandée n'existe pas. Retournez sur koreavincheck.com pour votre contrôle VIN.",
  },
  sign_up: {
    title: "Inscription — koreavincheck.com",
    description:
      "Créez un compte koreavincheck gratuit pour enregistrer vos rapports VIN et vérifier l'historique plus rapidement.",
  },
  checkout: {
    title: "Paiement — rapport VIN | koreavincheck.com",
    description: "Paiement sécurisé pour votre rapport historique VIN. Accès instantané après confirmation.",
  },
  purchases: {
    title: "Achats — koreavincheck.com",
    description: "Historique de vos achats de rapports VIN et accès aux rapports précédents.",
  },
  forgot_password: {
    title: "Mot de passe oublié — koreavincheck.com",
    description: "Réinitialisez le mot de passe de votre compte koreavincheck pour retrouver l'accès aux rapports VIN.",
  },
  reset_password: {
    title: "Réinitialiser le mot de passe — koreavincheck.com",
    description: "Définissez un nouveau mot de passe pour votre compte koreavincheck.",
  },
};

const BG = {
  home: {
    title: "Проверка VIN на автомобил — пробег, катастрофи и тотална щета | koreavincheck.com",
    description:
      "Мигновена проверка на VIN — потвърдете реалния пробег, разкрийте пълната история на катастрофи и записи за тотална щета за всеки автомобил.",
  },
  pricing: {
    title: "Цени — отчети за история на VIN | koreavincheck.com",
    description:
      "Един достъпен VIN отчет: пробег, катастрофи, тотална щета и кражба. Мигновена доставка. Без абонамент.",
  },
  auth: {
    title: "Вход — koreavincheck.com",
    description:
      "Влезте или създайте безплатен акаунт за мигновени VIN проверки и достъп до отчети за история.",
  },
  dashboard: {
    title: "Моите отчети — история VIN | koreavincheck.com",
    description: "Прегледайте отчетите за история на автомобили и направете нови VIN проверки.",
  },
  vin_result: {
    title: "Отчет за история на VIN — koreavincheck.com",
    description:
      "Пълен отчет: пробег, катастрофи, собственици, застраховка и търгове. Мигновен достъп след покупка.",
  },
  country_usa: {
    title: "Автомобили от САЩ — VIN проверка, пробег и катастрофи | koreavincheck.com",
    description:
      "Проверете история на внос от САЩ по VIN: пробег, катастрофи, тотална щета, кражба и търгове. Мигновен отчет на koreavincheck.com.",
  },
  country_korea: {
    title: "Автомобили от Корея — VIN проверка и история | koreavincheck.com",
    description:
      "Проверете корейски внос по VIN: пробег, катастрофи, експорт и търгове. Пълен отчет на koreavincheck.com.",
  },
  country_canada: {
    title: "Автомобили от Канада — VIN проверка и история | koreavincheck.com",
    description:
      "Проверете канадски автомобил по VIN: пробег, катастрофи, тотална щета и кражба. Мигновен отчет на koreavincheck.com.",
  },
  free_decoder: {
    title: "Безплатен VIN декодер — декодиране на VIN номер | koreavincheck.com",
    description:
      "Безплатен VIN декодер: година, марка, модел и комплектация. Проверете VIN и поръчайте пълен отчет на koreavincheck.com.",
  },
  how_it_works: {
    title: "Как работи — VIN проверка стъпка по стъпка | koreavincheck.com",
    description:
      "Въведете VIN, платете сигурно и получете пълния отчет за секунди. Пробег, катастрофи, тотална щета и още.",
  },
  faq: {
    title: "ЧЗВ — VIN проверка и отчети за история | koreavincheck.com",
    description:
      "Отговори за VIN проверки, пробег, катастрофи, тотална щета, плащания и отчети за история на koreavincheck.com.",
  },
  terms: {
    title: "Общи условия — koreavincheck.com",
    description: "Общи условия за koreavincheck.com и услугите за VIN отчети.",
  },
  privacy: {
    title: "Поверителност — koreavincheck.com",
    description: "Как koreavincheck.com събира, използва и защитава вашите лични данни.",
  },
  not_found: {
    title: "Страницата не е намерена — koreavincheck.com",
    description: "Заявената страница не съществува. Върнете се на koreavincheck.com за VIN проверка.",
  },
  sign_up: {
    title: "Регистрация — koreavincheck.com",
    description:
      "Създайте безплатен koreavincheck акаунт, за да запазвате VIN отчети и по-бързо да проверявате история.",
  },
  checkout: {
    title: "Плащане — VIN отчет | koreavincheck.com",
    description: "Сигурно плащане за VIN отчет. Мигновен достъп след потвърждение.",
  },
  purchases: {
    title: "Покупки — koreavincheck.com",
    description: "История на покупките на VIN отчети и достъп до предишни отчети.",
  },
  forgot_password: {
    title: "Забравена парола — koreavincheck.com",
    description: "Нулирайте паролата на koreavincheck акаунта си, за да възстановите достъп до VIN отчети.",
  },
  reset_password: {
    title: "Нова парола — koreavincheck.com",
    description: "Задайте нова парола за koreavincheck акаунта си.",
  },
};

for (const [pageKey, entry] of Object.entries(DE)) {
  if (!seoData[pageKey]) {
    console.error("Unknown page key:", pageKey);
    process.exit(1);
  }
  seoData[pageKey].de = entry;
}

for (const [pageKey, entry] of Object.entries(FR)) {
  seoData[pageKey].fr = entry;
}

for (const [pageKey, entry] of Object.entries(BG)) {
  seoData[pageKey].bg = entry;
}

fs.writeFileSync(seoPath, JSON.stringify(seoData, null, 2) + "\n", "utf8");
console.log("Updated de/fr/bg SEO for", Object.keys(DE).length, "pages each");
