import React, { useEffect, useMemo, useRef, useState } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import {
  Home,
  Building2,
  Phone,
  Mail,
  Instagram,
  Facebook,
  Globe,
  ChevronLeft,
  ChevronRight,
  Plus,
  Pencil,
  Trash2,
  Upload,
  Save,
  Download,
  Settings,
  Check,
  Languages,
  Lock,
  LogIn,
} from "lucide-react";

// shadcn/ui (в среде предпросмотра доступны эти импорты)
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { toast } from "sonner";

/**
 * Обновлённая версия:
 * - Альпийский размытый фон с параллаксом
 * - Мультиязычность RU/DE/EN
 * - Скрытый конструктор (доступ по ?edit и паролю qwe123!)
 * - Широкая панель редактора (~820px) + кнопка «Сохранить на сервер»
 * - Улучшенный дизайн (glassmorphism, анимации)
 */

// ===== i18n =====
const LANGS = ["ru", "de", "en"] as const;
type Lang = typeof LANGS[number];

const TRANSLATIONS: Record<Lang, any> = {
  ru: {
    brand: { name: "BergStay Berchtesgaden", tagline: "Квартиры посуточно в сердце Берхтесгадена" },
    nav: { home: "Главная страница", apartments: "Наши квартиры", contacts: "Контакты", request: "Оставить заявку" },
    hero: {
      title: "Берхтесгаден ждёт вас",
      subtitle:
        "Уютные апартаменты посуточно: пешком до Königssee, Ватцмана, соляных шахт и панорамных троп.",
      ctaBook: "Забронировать",
      ctaBrowse: "Посмотреть квартиры",
      highlights: [
        { title: "Локация", text: "5–10 минут до достопримечательностей и ÖPNV." },
        { title: "Комфорт", text: "Самозаселение, Wi‑Fi 500 Мбит/с, свежие комплекты белья." },
        { title: "Гибкость", text: "Скидки от 3 ночей, ранний заезд по доступности." },
      ],
      cityTitle: "Что посмотреть в Берхтесгадене",
      cityTips: [
        { title: "Königssee", text: "Горное озеро с лодками до St. Bartholomä." },
        { title: "Kehlsteinhaus", text: "Орлиное гнездо, панорамы Альп (сезонно)." },
        { title: "Salzbergwerk", text: "Соляные шахты, горки и подземное озеро." },
      ],
    },
    contacts: {
      title: "Связаться с нами",
      faq: "Частые вопросы",
      parking: "Парковка? Бесплатно при доме или рядом.",
      checkin: "Чек‑ин/чек‑аут? После 15:00 / до 11:00 (самозаселение).",
      pets: "Домашние животные? По запросу, возможно доп.уборка.",
    },
    request: {
      title: "Оставить заявку",
      subtitle: "Ответим в течение дня и подберём лучший вариант.",
      name: "Имя",
      email: "E‑mail",
      phone: "Мобильный номер (DE)",
      comment: "Комментарий",
      consent: "Я даю согласие на обработку персональных данных в соответствии с §26 BDSG и GDPR.",
      send: "Отправить",
      view: "Посмотреть заявки (локально)",
    },
    misc: { search: "Поиск по адресу, названию, удобствам…" },
  },
  de: {
    brand: { name: "BergStay Berchtesgaden", tagline: "Ferienwohnungen im Herzen von Berchtesgaden" },
    nav: { home: "Startseite", apartments: "Unsere Wohnungen", contacts: "Kontakt", request: "Anfrage senden" },
    hero: {
      title: "Berchtesgaden heißt Sie willkommen",
      subtitle:
        "Gemütliche Apartments zur Kurzzeitmiete: fußläufig zum Königssee, Watzmann, Salzbergwerk & Panoramawegen.",
      ctaBook: "Jetzt buchen",
      ctaBrowse: "Wohnungen ansehen",
      highlights: [
        { title: "Lage", text: "5–10 Min zu Sehenswürdigkeiten und ÖPNV." },
        { title: "Komfort", text: "Self‑Check‑in, 500 Mbit/s WLAN, frische Bettwäsche." },
        { title: "Flexibel", text: "Rabatte ab 3 Nächten, früher Check‑in nach Verfügbarkeit." },
      ],
      cityTitle: "Was man in Berchtesgaden sehen sollte",
      cityTips: [
        { title: "Königssee", text: "Bergsee mit Elektroböötchen nach St. Bartholomä." },
        { title: "Kehlsteinhaus", text: "Adlernest mit Alpenpanorama (saisonal)." },
        { title: "Salzbergwerk", text: "Salzmine mit Rutschen und Untergrundsee." },
      ],
    },
    contacts: {
      title: "Kontakt",
      faq: "FAQ",
      parking: "Parken? Kostenlos am Haus oder in der Nähe.",
      checkin: "Check‑in/out? Nach 15:00 / bis 11:00 (Self‑Check‑in).",
      pets: "Haustiere? Auf Anfrage, evtl. Zusatzreinigung.",
    },
    request: {
      title: "Anfrage senden",
      subtitle: "Wir melden uns innerhalb eines Tages mit dem besten Vorschlag.",
      name: "Name",
      email: "E‑Mail",
      phone: "Mobilnummer (DE)",
      comment: "Kommentar",
      consent: "Ich stimme der Verarbeitung personenbezogener Daten gemäß §26 BDSG und DSGVO zu.",
      send: "Senden",
      view: "Anfragen ansehen (lokal)",
    },
    misc: { search: "Suche nach Adresse, Name, Ausstattung…" },
  },
  en: {
    brand: { name: "BergStay Berchtesgaden", tagline: "Short‑stay apartments in the heart of Berchtesgaden" },
    nav: { home: "Home", apartments: "Our Apartments", contacts: "Contacts", request: "Send Request" },
    hero: {
      title: "Berchtesgaden awaits you",
      subtitle:
        "Cozy short‑stay apartments: walk to Königssee, Watzmann, salt mines and panoramic trails.",
      ctaBook: "Book now",
      ctaBrowse: "Browse apartments",
      highlights: [
        { title: "Location", text: "5–10 min to sights & public transport." },
        { title: "Comfort", text: "Self check‑in, 500 Mbps Wi‑Fi, fresh linens." },
        { title: "Flexibility", text: "Discounts from 3 nights, early check‑in when available." },
      ],
      cityTitle: "What to see in Berchtesgaden",
      cityTips: [
        { title: "Königssee", text: "Emerald alpine lake with boats to St. Bartholomä." },
        { title: "Kehlsteinhaus", text: "Eagle's Nest with alpine panorama (seasonal)." },
        { title: "Salt Mine", text: "Slides and an underground lake—fun for all ages." },
      ],
    },
    contacts: {
      title: "Get in touch",
      faq: "FAQ",
      parking: "Parking? Free at the house or nearby.",
      checkin: "Check‑in/out? After 15:00 / until 11:00 (self check‑in).",
      pets: "Pets? On request, additional cleaning possible.",
    },
    request: {
      title: "Send a request",
      subtitle: "We'll reply within a day with the best option.",
      name: "Name",
      email: "E‑mail",
      phone: "Mobile (DE)",
      comment: "Comment",
      consent: "I consent to data processing under §26 BDSG and GDPR.",
      send: "Send",
      view: "View requests (local)",
    },
    misc: { search: "Search by address, name, amenities…" },
  },
};

// ===== Данные сайта (содержание на одном языке — RU по умолчанию) =====
const DEFAULT_DATA = {
  brand: {
    name: "BergStay Berchtesgaden",
    tagline: "Квартиры посуточно в сердце Берхтесгадена",
    accent: "#0ea5e9",
    phone: "+49 170 0000000",
    email: "stay@bergstay.de",
    socials: {
      instagram: "https://instagram.com/bergstay",
      facebook: "https://facebook.com/bergstay",
      website: "https://bergstay.de",
    },
  },
  backgrounds: [
    // Фото Альп/Берхтесгадена (замените на свои)
    "https://images.unsplash.com/photo-1501785888041-af3ef285b470?q=80&w=1920&auto=format&fit=crop", // Alps
    "https://images.unsplash.com/photo-1469474968028-56623f02e42e?q=80&w=1920&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1523419409543-a5e549c1cfb7?q=80&w=1920&auto=format&fit=crop",
  ],
  apartments: [
    {
      id: "apt1",
      title: { ru: "Alpenblick Studio", de: "Alpenblick Studio", en: "Alpenblick Studio" },
      address: "Am Hof 12, 83471 Berchtesgaden",
      area: 32,
      capacity: 2,
      price: 95,
      amenities: ["Кухня", "Балкон", "Горный вид", "Wi‑Fi", "Парковка"],
      images: [
        "https://images.unsplash.com/photo-1505691723518-36a5ac3b2d95?q=80&w=1600&auto=format&fit=crop",
        "https://images.unsplash.com/photo-1484154218962-a197022b5858?q=80&w=1600&auto=format&fit=crop",
        "https://images.unsplash.com/photo-1501183638710-841dd1904471?q=80&w=1600&auto=format&fit=crop",
      ],
    },
    {
      id: "apt2",
      title: { ru: "Königssee Apartment", de: "Königssee Apartment", en: "Königssee Apartment" },
      address: "Seestraße 7, 83471 Schönau am Königssee",
      area: 48,
      capacity: 4,
      price: 129,
      amenities: ["2 комнаты", "Терраса", "Кофемашина", "Wi‑Fi", "Парковка"],
      images: [
        "https://images.unsplash.com/photo-1560448204-603b3fc33ddc?q=80&w=1600&auto=format&fit=crop",
        "https://images.unsplash.com/photo-1519710164239-da123dc03ef4?q=80&w=1600&auto=format&fit=crop",
        "https://images.unsplash.com/photo-1616596873332-b26b4d65d6dd?q=80&w=1600&auto=format&fit=crop",
      ],
    },
    {
      id: "apt3",
      title: { ru: "Watzmann Loft", de: "Watzmann Loft", en: "Watzmann Loft" },
      address: "Watzmannstraße 3, 83471 Berchtesgaden",
      area: 64,
      capacity: 4,
      price: 149,
      amenities: ["Панорама", "Камин", "Кухня", "Стиралка", "Wi‑Fi"],
      images: [
        "https://images.unsplash.com/photo-1501183638710-841dd1904471?q=80&w=1600&auto=format&fit=crop",
        "https://images.unsplash.com/photo-1501045661006-fcebe0257c3f?q=80&w=1600&auto=format&fit=crop",
      ],
    },
  ],
  contacts: {
    email: "stay@bergstay.de",
    phone: "+49 170 0000000",
    whatsapp: "+49 170 0000000",
    instagram: "https://instagram.com/bergstay",
    facebook: "https://facebook.com/bergstay",
    address: "Bahnhofplatz 1, 83471 Berchtesgaden, Germany",
    website: "https://bergstay.de",
  },
};

function useLocalStorage(key: string, initialValue: any) {
  const [value, setValue] = useState(() => {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch {
      return initialValue;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {}
  }, [key, value]);
  return [value, setValue] as const;
}

function usePageHash() {
  const [page, setPage] = useState(() => location.hash.replace("#", "") || "home");
  useEffect(() => {
    const onHash = () => setPage(location.hash.replace("#", "") || "home");
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);
  const navigate = (p: string) => {
    location.hash = p;
    setPage(p);
  };
  return { page, navigate };
}

function useParallax() {
  const { scrollY } = useScroll();
  const y = useTransform(scrollY, [0, 600], [0, -60]);
  return y;
}

function LangSwitch({ lang, setLang }: { lang: Lang; setLang: (l: Lang) => void }) {
  return (
    <div className="flex items-center gap-1">
      <Languages className="h-4 w-4" />
      {LANGS.map((l) => (
        <Button
          key={l}
          variant={lang === l ? "default" : "ghost"}
          size="sm"
          className="rounded-2xl px-2"
          onClick={() => setLang(l)}
        >
          {l.toUpperCase()}
        </Button>
      ))}
    </div>
  );
}

function StickyHeader({ t, brand, onNavigate, page, onOpenBuilder, lang, setLang, isAdmin }: any) {
  return (
    <div className="fixed top-0 left-0 right-0 z-50 border-b bg-white/60 backdrop-blur">
      <div className="max-w-7xl mx-auto flex items-center justify-between px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-sky-400 to-sky-600" aria-hidden />
          <div className="leading-tight">
            <div className="font-semibold text-lg">{brand.name}</div>
            <div className="text-xs text-slate-500">{brand.tagline}</div>
          </div>
        </div>
        <nav className="hidden md:flex items-center gap-2">
          {[
            { key: "home", label: t("nav.home"), icon: Home },
            { key: "apartments", label: t("nav.apartments"), icon: Building2 },
            { key: "contacts", label: t("nav.contacts"), icon: Phone },
            { key: "request", label: t("nav.request"), icon: Mail },
          ].map(({ key, label, icon: Icon }) => (
            <Button key={key} variant={page === key ? "default" : "ghost"} onClick={() => onNavigate(key)} className="rounded-2xl">
              <Icon className="mr-2 h-4 w-4" />
              {label}
            </Button>
          ))}
          <Separator orientation="vertical" className="h-6" />
          <LangSwitch lang={lang} setLang={setLang} />
          {isAdmin && (
            <>
              <Separator orientation="vertical" className="h-6" />
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button onClick={onOpenBuilder} variant="outline" className="rounded-2xl">
                      <Settings className="h-4 w-4 mr-2" /> Конструктор
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>Редактировать сайт</TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </>
          )}
        </nav>
      </div>
    </div>
  );
}

function AlpineBackground({ images }: { images: string[] }) {
  const [idx, setIdx] = useState(0);
  const y = useParallax();
  useEffect(() => {
    const id = setInterval(() => setIdx((i) => (i + 1) % images.length), 7000);
    return () => clearInterval(id);
  }, [images.length]);
  return (
    <div className="fixed inset-0 -z-10 overflow-hidden">
      <motion.div style={{ y }} className="absolute inset-0">
        <motion.div
          key={idx}
          initial={{ opacity: 0, scale: 1.05 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.0 }}
          className="absolute inset-0"
          style={{
            backgroundImage: `url(${images[idx]})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
            filter: "blur(8px)",
            transform: "scale(1.08)",
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-white/60 via-white/30 to-white" />
      </motion.div>
    </div>
  );
}

function Hero({ t }: any) {
  return (
    <div className="relative overflow-hidden rounded-3xl border shadow-sm">
      <div className="relative bg-white/65 backdrop-blur p-8 md:p-14">
        <h1 className="text-3xl md:text-5xl font-bold tracking-tight">{t("hero.title")}</h1>
        <p className="mt-4 text-lg text-slate-700 max-w-3xl">{t("hero.subtitle")}</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Badge className="rounded-2xl">Self Check‑in</Badge>
          <Badge className="rounded-2xl" variant="secondary">3+ Nights Discount</Badge>
          <Badge className="rounded-2xl" variant="outline">Sparkling Clean</Badge>
        </div>
        <div className="mt-8 flex gap-3">
          <a href="#request"><Button size="lg" className="rounded-2xl bg-gradient-to-r from-sky-500 to-cyan-500 hover:brightness-110">{t("hero.ctaBook")}</Button></a>
          <a href="#apartments"><Button size="lg" variant="outline" className="rounded-2xl">{t("hero.ctaBrowse")}</Button></a>
        </div>
      </div>
    </div>
  );
}

function Highlights({ t }: any) {
  const list = t("hero.highlights");
  return (
    <div className="grid md:grid-cols-3 gap-4">
      {list.map((h: any, i: number) => (
        <Card key={i} className="rounded-3xl hover:shadow-lg transition-shadow">
          <CardHeader>
            <CardTitle>{h.title}</CardTitle>
          </CardHeader>
          <CardContent className="text-slate-600">{h.text}</CardContent>
        </Card>
      ))}
    </div>
  );
}

function CityTips({ t }: any) {
  const tips = t("hero.cityTips");
  return (
    <Card className="rounded-3xl">
      <CardHeader>
        <CardTitle>{t("hero.cityTitle")}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid md:grid-cols-3 gap-4">
          {tips.map((tip: any, i: number) => (
            <div key={i} className="p-4 rounded-2xl border bg-white/70 hover:shadow-md transition-shadow">
              <div className="font-semibold">{tip.title}</div>
              <div className="text-slate-600 mt-1">{tip.text}</div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

function ApartmentCard({ apt, lang }: any) {
  const [idx, setIdx] = useState(0);
  const prev = () => setIdx((i) => (i - 1 + apt.images.length) % apt.images.length);
  const next = () => setIdx((i) => (i + 1) % apt.images.length);
  const title = apt.title?.[lang] || apt.title?.ru || apt.title || "Apartment";
  return (
    <Card className="rounded-3xl overflow-hidden hover:shadow-xl transition-shadow">
      <div className="relative h-56 md:h-64">
        <img src={apt.images[idx]} alt={title} className="w-full h-full object-cover" />
        <div className="absolute inset-0 flex items-center justify-between p-2">
          <Button variant="secondary" size="icon" className="rounded-full" onClick={prev} aria-label="Prev">
            <ChevronLeft className="h-5 w-5" />
          </Button>
          <Button variant="secondary" size="icon" className="rounded-full" onClick={next} aria-label="Next">
            <ChevronRight className="h-5 w-5" />
          </Button>
        </div>
      </div>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span>{title}</span>
          <span className="text-sky-600 font-semibold">€{apt.price}/night</span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="text-slate-600">
          <div><span className="font-medium">Address:</span> {apt.address}</div>
          <div className="flex gap-4 mt-1 text-sm">
            <div>Area: {apt.area} m²</div>
            <div>Guests: {apt.capacity}</div>
          </div>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {apt.amenities.map((a: string, i: number) => (
            <Badge key={i} variant="outline" className="rounded-2xl">{a}</Badge>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

function ApartmentsPage({ site, t, lang }: any) {
  const [query, setQuery] = useState("");
  const filtered = useMemo(() => {
    const q = query.toLowerCase();
    return site.apartments.filter((a: any) =>
      [a.title?.[lang] || a.title, a.address, ...(a.amenities || [])].join(" ").toLowerCase().includes(q)
    );
  }, [query, site.apartments, lang]);
  return (
    <div>
      <div className="flex items-center gap-3 mb-4">
        <Input placeholder={t("misc.search")} value={query} onChange={(e) => setQuery(e.target.value)} className="rounded-2xl" />
      </div>
      <div className="grid md:grid-cols-2 gap-5">
        {filtered.map((apt: any) => (
          <ApartmentCard key={apt.id} apt={apt} lang={lang} />
        ))}
      </div>
    </div>
  );
}

function ContactsPage({ site, t }: any) {
  const c = site.contacts;
  return (
    <div className="grid md:grid-cols-2 gap-6">
      <Card className="rounded-3xl">
        <CardHeader>
          <CardTitle>{t("contacts.title")}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-slate-700">
          <div className="flex items-center gap-3"><Mail className="h-4 w-4"/> <a className="underline" href={`mailto:${c.email}`}>{c.email}</a></div>
          <div className="flex items-center gap-3"><Phone className="h-4 w-4"/> <a className="underline" href={`tel:${c.phone}`}>{c.phone}</a></div>
          <div className="flex items-center gap-3"><Instagram className="h-4 w-4"/> <a className="underline" href={c.instagram} target="_blank" rel="noreferrer">Instagram</a></div>
          <div className="flex items-center gap-3"><Facebook className="h-4 w-4"/> <a className="underline" href={c.facebook} target="_blank" rel="noreferrer">Facebook</a></div>
          <div className="flex items-center gap-3"><Globe className="h-4 w-4"/> <a className="underline" href={c.website} target="_blank" rel="noreferrer">Website</a></div>
          <Separator />
          <div><span className="font-medium">Address:</span><br/>{c.address}</div>
        </CardContent>
      </Card>
      <Card className="rounded-3xl">
        <CardHeader>
          <CardTitle>{t("contacts.faq")}</CardTitle>
        </CardHeader>
        <CardContent className="text-slate-700 space-y-3">
          <div>{t("contacts.parking")}</div>
          <div>{t("contacts.checkin")}</div>
          <div>{t("contacts.pets")}</div>
        </CardContent>
      </Card>
    </div>
  );
}

function RequestPage({ t }: any) {
  const [form, setForm] = useState({ name: "", email: "", phone: "", comment: "", consent: false });
  const onChange = (k: string, v: any) => setForm((f) => ({ ...f, [k]: v }));
  const onSubmit = (e: any) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.phone || !form.consent) {
      toast.error("Заполните обязательные поля и согласие на обработку данных.");
      return;
    }
    const leads = JSON.parse(localStorage.getItem("leads") || "[]");
    leads.push({ ...form, ts: new Date().toISOString() });
    localStorage.setItem("leads", JSON.stringify(leads));
    toast.success("Заявка отправлена! Мы свяжемся с вами.");
    setForm({ name: "", email: "", phone: "", comment: "", consent: false });
  };
  return (
    <Card className="rounded-3xl">
      <CardHeader>
        <CardTitle>{t("request.title")}</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-slate-600 mb-4">{t("request.subtitle")}</p>
        <form className="grid gap-3" onSubmit={onSubmit}>
          <div className="grid md:grid-cols-2 gap-3">
            <div>
              <Label>{t("request.name")}</Label>
              <Input value={form.name} onChange={(e) => onChange("name", (e.target as any).value)} className="rounded-2xl" required />
            </div>
            <div>
              <Label>{t("request.email")}</Label>
              <Input type="email" value={form.email} onChange={(e) => onChange("email", (e.target as any).value)} className="rounded-2xl" required />
            </div>
            <div>
              <Label>{t("request.phone")}</Label>
              <Input placeholder="+49 170 1234567" value={form.phone} onChange={(e) => onChange("phone", (e.target as any).value)} className="rounded-2xl" required />
            </div>
            <div className="md:col-span-2">
              <Label>{t("request.comment")}</Label>
              <Textarea rows={4} value={form.comment} onChange={(e) => onChange("comment", (e.target as any).value)} className="rounded-2xl" placeholder="Dates, guests, preferences…" />
            </div>
          </div>
          <div className="flex items-center gap-3 mt-1">
            <Switch id="consent" checked={form.consent} onCheckedChange={(v) => onChange("consent", v)} />
            <Label htmlFor="consent" className="text-sm text-slate-600 cursor-pointer">{t("request.consent")}</Label>
          </div>
          <div className="flex gap-2 mt-2">
            <Button type="submit" className="rounded-2xl"><Check className="h-4 w-4 mr-2"/>{t("request.send")}</Button>
            <Button type="button" variant="outline" className="rounded-2xl" onClick={() => alert(JSON.stringify(JSON.parse(localStorage.getItem("leads")||"[]"), null, 2))}>{t("request.view")}</Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

function Builder({ site, setSite, lang, setLang, t, saveToServer }: any) {
  const fileRef = useRef<HTMLInputElement | null>(null);
  const downloadJson = () => {
    const blob = new Blob([JSON.stringify(site, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "site-data.json";
    a.click();
    URL.revokeObjectURL(url);
  };
  const uploadJson = (e: any) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(String(reader.result));
        setSite(data);
        toast.success("Данные импортированы");
      } catch {
        toast.error("Не удалось прочитать JSON");
      }
    };
    reader.readAsText(file);
  };
  const addApartment = () => {
    const id = `apt${Math.random().toString(36).slice(2, 7)}`;
    setSite((s: any) => ({
      ...s,
      apartments: [
        ...s.apartments,
        {
          id,
          title: { ru: "Новая квартира", de: "Neue Wohnung", en: "New Apartment" },
          address: "Укажите адрес",
          area: 40,
          capacity: 2,
          price: 100,
          amenities: ["Wi‑Fi"],
          images: ["https://images.unsplash.com/photo-1505691723518-36a5ac3b2d95?q=80&w=1600&auto=format&fit=crop"],
        },
      ],
    }));
  };
  const removeApartment = (id: string) => setSite((s: any) => ({ ...s, apartments: s.apartments.filter((a: any) => a.id !== id) }));
  const updateApartment = (id: string, patch: any) => setSite((s: any) => ({
    ...s,
    apartments: s.apartments.map((a: any) => (a.id === id ? { ...a, ...patch } : a)),
  }));

  return (
    <Tabs defaultValue="brand" className="w-full">
      <TabsList className="grid grid-cols-3 lg:grid-cols-7">
        <TabsTrigger value="brand">Бренд</TabsTrigger>
        <TabsTrigger value="home">Главная</TabsTrigger>
        <TabsTrigger value="apartments">Квартиры</TabsTrigger>
        <TabsTrigger value="contacts">Контакты</TabsTrigger>
        <TabsTrigger value="request">Заявка</TabsTrigger>
        <TabsTrigger value="lang">Язык</TabsTrigger>
        <TabsTrigger value="data">Данные</TabsTrigger>
      </TabsList>

      <TabsContent value="brand" className="space-y-4">
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <Label>Название</Label>
            <Input value={site.brand.name} onChange={(e) => setSite({ ...site, brand: { ...site.brand, name: (e.target as any).value } })} />
          </div>
          <div>
            <Label>Слоган</Label>
            <Input value={site.brand.tagline} onChange={(e) => setSite({ ...site, brand: { ...site.brand, tagline: (e.target as any).value } })} />
          </div>
          <div>
            <Label>Цвет акцента</Label>
            <Input type="color" value={site.brand.accent} onChange={(e) => setSite({ ...site, brand: { ...site.brand, accent: (e.target as any).value } })} />
          </div>
          <div>
            <Label>Телефон</Label>
            <Input value={site.brand.phone} onChange={(e) => setSite({ ...site, brand: { ...site.brand, phone: (e.target as any).value } })} />
          </div>
          <div>
            <Label>E‑mail</Label>
            <Input value={site.brand.email} onChange={(e) => setSite({ ...site, brand: { ...site.brand, email: (e.target as any).value } })} />
          </div>
          <div>
            <Label>Фоновые фото (по одному URL в строке)</Label>
            <Textarea
              rows={4}
              value={site.backgrounds.join("\n")}
              onChange={(e) =>
                setSite({
                  ...site,
                  backgrounds: String((e.target as any).value)
                    .split(/\r?\n|,/)
                    .map((s) => s.trim())
                    .filter(Boolean),
                })
              }
            />
          </div>
        </div>
      </TabsContent>

      <TabsContent value="home" className="space-y-4">
        <p className="text-sm text-slate-600">Основные тексты редактируются через вкладку «Язык»</p>
      </TabsContent>

      <TabsContent value="apartments" className="space-y-4">
        <div className="flex justify-between items-center">
          <div className="font-medium">Список квартир ({site.apartments.length})</div>
          <Button onClick={addApartment} className="rounded-2xl"><Plus className="h-4 w-4 mr-2"/>Добавить</Button>
        </div>
        {site.apartments.map((a: any) => (
          <Card key={a.id} className="rounded-2xl">
            <CardHeader>
              <CardTitle className="grid md:grid-cols-4 gap-3 items-center">
                <Input value={a.title?.[lang] || ""} onChange={(e) => updateApartment(a.id, { title: { ...a.title, [lang]: (e.target as any).value } })} />
                <div className="md:col-span-3 flex items-center justify-end gap-2">
                  <Button variant="outline" size="icon" className="rounded-xl" onClick={() => removeApartment(a.id)}><Trash2 className="h-4 w-4"/></Button>
                </div>
              </CardTitle>
            </CardHeader>
            <CardContent className="grid md:grid-cols-2 gap-3">
              <div>
                <Label>Адрес</Label>
                <Input value={a.address} onChange={(e) => updateApartment(a.id, { address: (e.target as any).value })} />
              </div>
              <div>
                <Label>Площадь (м²)</Label>
                <Input type="number" value={a.area} onChange={(e) => updateApartment(a.id, { area: Number((e.target as any).value) })} />
              </div>
              <div>
                <Label>Гостей</Label>
                <Input type="number" value={a.capacity} onChange={(e) => updateApartment(a.id, { capacity: Number((e.target as any).value) })} />
              </div>
              <div>
                <Label>Цена за ночь (€)</Label>
                <Input type="number" value={a.price} onChange={(e) => updateApartment(a.id, { price: Number((e.target as any).value) })} />
              </div>
              <div className="md:col-span-2">
                <Label>Удобства (через запятую)</Label>
                <Input value={a.amenities.join(", ")} onChange={(e) => updateApartment(a.id, { amenities: String((e.target as any).value).split(",").map((s) => s.trim()).filter(Boolean) })} />
              </div>
              <div className="md:col-span-2">
                <Label>Фото (по одному URL в строке)</Label>
                <Textarea
                  rows={3}
                  value={a.images.join("\n")}
                  onChange={(e) =>
                    updateApartment(a.id, {
                      images: String((e.target as any).value)
                        .split(/\r?\n|,/)
                        .map((s) => s.trim())
                        .filter(Boolean),
                    })
                  }
                />
              </div>
            </CardContent>
          </Card>
        ))}
      </TabsContent>

      <TabsContent value="contacts" className="grid md:grid-cols-2 gap-4">
        {Object.entries(site.contacts).map(([k, v]: any) => (
          <div key={k}>
            <Label>{k}</Label>
            <Input value={v as any} onChange={(e) => setSite({ ...site, contacts: { ...site.contacts, [k]: (e.target as any).value } })} />
          </div>
        ))}
      </TabsContent>

      <TabsContent value="request" className="space-y-2">
        <p className="text-sm text-slate-600">Тексты формы редактируйте во вкладке «Язык»</p>
      </TabsContent>

      <TabsContent value="lang" className="space-y-4">
        <div className="flex items-center gap-2">
          <Label>Текущий язык</Label>
          <LangSwitch lang={lang} setLang={setLang} />
        </div>
        <Card className="rounded-2xl">
          <CardHeader>
            <CardTitle>Переводы интерфейса</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Label>Заголовок (Hero)</Label>
            <Input value={TRANSLATIONS[lang].hero.title} onChange={(e) => { TRANSLATIONS[lang].hero.title = (e.target as any).value; toast.message("Сохраните изменения (локально/сервер)"); }} />
            <Label>Подзаголовок</Label>
            <Textarea rows={3} value={TRANSLATIONS[lang].hero.subtitle} onChange={(e) => { TRANSLATIONS[lang].hero.subtitle = (e.target as any).value; }} />
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="data" className="space-y-3">
        <div className="flex flex-wrap gap-2">
          <Button onClick={downloadJson} className="rounded-2xl"><Download className="h-4 w-4 mr-2"/>Скачать JSON</Button>
          <Button variant="outline" onClick={() => fileRef.current?.click()} className="rounded-2xl"><Upload className="h-4 w-4 mr-2"/>Загрузить JSON</Button>
          <input ref={fileRef} type="file" accept="application/json" className="hidden" onChange={uploadJson} />
          <Button variant="default" onClick={saveToServer} className="rounded-2xl"><Save className="h-4 w-4 mr-2"/>Сохранить на сервер</Button>
        </div>
        <p className="text-sm text-slate-600">Локально — в вашем браузере. Для серверного сохранения настройте /api/update-site на хостинге.</p>
      </TabsContent>
    </Tabs>
  );
}

function AdminLoginDialog({ open, setOpen, onSuccess }: any) {
  const [password, setPassword] = useState("");
  const submit = () => {
    if (password === "qwe123!") {
      localStorage.setItem("adminAuth", "true");
      toast.success("Админ‑режим активирован");
      setOpen(false);
      onSuccess?.();
    } else {
      toast.error("Неверный пароль");
    }
  };
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="sm:max-w-[420px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2"><Lock className="h-4 w-4"/> Вход для администратора</DialogTitle>
          <DialogDescription>Введите пароль, чтобы открыть конструктор.</DialogDescription>
        </DialogHeader>
        <div className="grid gap-3">
          <Label>Пароль</Label>
          <Input type="password" value={password} onChange={(e) => setPassword((e.target as any).value)} placeholder="•••••••" />
          <Button onClick={submit} className="rounded-2xl"><LogIn className="h-4 w-4 mr-2"/>Войти</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default function App() {
  const [site, setSite] = useLocalStorage("site-data", DEFAULT_DATA);
  const { page, navigate } = usePageHash();
  const [builderOpen, setBuilderOpen] = useState(false);
  const [lang, setLang] = useState<Lang>(() => (localStorage.getItem("lang") as Lang) || "ru");
  const [isAdmin, setIsAdmin] = useState<boolean>(() => localStorage.getItem("adminAuth") === "true");
  const [loginOpen, setLoginOpen] = useState(false);

  useEffect(() => {
    document.documentElement.style.setProperty("--accent", site.brand.accent);
  }, [site.brand.accent]);

  useEffect(() => {
    localStorage.setItem("lang", lang);
  }, [lang]);

  // Отображать модал логина, если есть ?edit и нет админ‑режима
  useEffect(() => {
    const qp = new URLSearchParams(location.search);
    if (qp.has("edit") && !isAdmin) setLoginOpen(true);
  }, [isAdmin]);

  const t = (path: string) => {
    const parts = path.split(".");
    let cur: any = TRANSLATIONS[lang];
    for (const p of parts) cur = cur?.[p];
    return cur ?? path;
  };

  const saveToServer = async () => {
    try {
      const endpoint = (window as any).__SAVE_ENDPOINT__ || "/api/update-site";
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ site, lang, translations: TRANSLATIONS }),
      });
      if (!res.ok) throw new Error(`${res.status}`);
      toast.success("Изменения сохранены на сервере");
    } catch (e: any) {
      console.warn("Server save failed:", e);
      toast.error("Не удалось сохранить на сервер (проверьте backend)");
    }
  };

  // ====== Простые runtime-тесты (самопроверка) ======
  useEffect(() => {
    try {
      const serialized = site.backgrounds.join("\n");
      const parsed = serialized.split(/\r?\n|,/).map((s) => s.trim()).filter(Boolean);
      if (parsed.length !== site.backgrounds.length) {
        console.warn("SelfTest: backgrounds length mismatch", { serialized, parsed, orig: site.backgrounds });
      }
    } catch (err) {
      console.warn("SelfTest failed:", err);
    }
  }, [site.backgrounds]);

  return (
    <div className="min-h-screen text-slate-900">
      <AlpineBackground images={site.backgrounds} />

      <StickyHeader
        t={t}
        brand={site.brand}
        page={page}
        onNavigate={navigate}
        onOpenBuilder={() => setBuilderOpen(true)}
        lang={lang}
        setLang={setLang}
        isAdmin={isAdmin}
      />

      <main className="max-w-7xl mx-auto px-4 pt-24 pb-16 space-y-10">
        {page === "home" && (
          <>
            <Hero t={t} />
            <Highlights t={t} />
            <CityTips t={t} />
          </>
        )}
        {page === "apartments" && <ApartmentsPage site={site} t={t} lang={lang} />}
        {page === "contacts" && <ContactsPage site={site} t={t} />}
        {page === "request" && <RequestPage t={t} />}
      </main>

      {/* Плавающая кнопка конструктора только для admin */}
      {isAdmin && (
        <div className="fixed bottom-5 right-5 hidden md:block">
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button size="lg" className="rounded-full shadow-xl" onClick={() => setBuilderOpen(true)}>
                  <Pencil className="h-5 w-5" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Открыть конструктор</TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
      )}

      {/* Панель конструктора (шире) */}
      <Sheet open={builderOpen} onOpenChange={setBuilderOpen}>
        <SheetContent side="right" className="w-[96vw] sm:w-[820px] overflow-y-auto">
          <SheetHeader>
            <SheetTitle>Конструктор сайта</SheetTitle>
          </SheetHeader>
          <div className="mt-4 space-y-4">
            <Builder site={site} setSite={setSite} lang={lang} setLang={setLang} t={t} saveToServer={saveToServer} />
          </div>
        </SheetContent>
      </Sheet>

      <footer className="border-t bg-white/70 backdrop-blur py-8 mt-10">
        <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-3 text-sm text-slate-600">
          <div>© {new Date().getFullYear()} {site.brand.name}. All rights reserved.</div>
          <div className="flex items-center gap-3">
            <a className="underline" href="#contacts">{t("nav.contacts")}</a>
            <span>·</span>
            <a className="underline" href="#request">{t("nav.request")}</a>
          </div>
        </div>
      </footer>

      {/* Модальное окно входа администратора */}
      <AdminLoginDialog open={loginOpen} setOpen={setLoginOpen} onSuccess={() => setIsAdmin(true)} />
    </div>
  );
}
