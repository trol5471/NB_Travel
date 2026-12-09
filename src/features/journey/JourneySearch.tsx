import { useMemo, useState } from 'react';
import { ArrowLeftRight, ArrowRight, Bus, CalendarDays, Clock3, ExternalLink, MapPin, Search, Ticket } from 'lucide-react';
import { communities } from '../../data/regions';
import { findJourneys } from './planner';

type Lang = 'en' | 'fr';
const text = {
  en: {
    title: 'Can I Get There?', sub: 'Search New Brunswick providers for a trip between two communities.',
    origin: 'From', destination: 'To', date: 'Travel date', search: 'Find options', swap: 'Swap origin and destination',
    choose: 'Choose a community from the suggestions to search.', same: 'Choose two different communities.',
    results: 'Travel options', noResults: 'No transportation options found for these locations in the current directory.',
    noResultsHelp: 'Try a nearby listed community or check with local providers. Regional listings do not confirm service to a particular address.',
    confirmed: 'Documented route', possible: 'Possible option', unverified: 'Unverified information',
    published: 'Both communities appear on an official route record.', possibleNote: 'The provider lists both communities, but this directory cannot confirm a route between them.',
    route: 'Route', mode: 'Transportation type', fare: 'Published fare', varies: 'Varies; check provider', unknownFare: 'Not published', duration: 'Travel duration', durationUnknown: 'Not available from verified data',
    scheduled: 'Scheduled / fixed route', reservation: 'Reservation or demand-responsive service', booking: 'Booking requirements', bookingLink: 'Provider booking information', schedule: 'Route or schedule source',
    dateNote: 'Date-specific timetables and real-time availability are not checked here. Confirm operating days, times, seats, and booking with the provider.',
    coverageNote: 'Community matches show documented coverage or route locations; they do not guarantee an available trip on this date.',
    leg: 'Leg', change: 'Change at', source: 'Official source', searchAgain: 'Search again',
  },
  fr: {
    title: 'Puis-je m’y rendre?', sub: 'Recherchez parmi les transporteurs du Nouveau-Brunswick entre deux localités.',
    origin: 'Départ', destination: 'Destination', date: 'Date du trajet', search: 'Trouver des options', swap: 'Inverser le départ et la destination',
    choose: 'Choisissez une localité dans les suggestions.', same: 'Choisissez deux localités différentes.',
    results: 'Options de transport', noResults: 'Aucune option de transport trouvée pour ces localités dans le répertoire actuel.',
    noResultsHelp: 'Essayez une localité voisine ou communiquez avec les transporteurs locaux. Une mention régionale ne confirme pas le service à une adresse précise.',
    confirmed: 'Trajet documenté', possible: 'Option possible', unverified: 'Information non vérifiée',
    published: 'Les deux localités figurent dans une source officielle du trajet.', possibleNote: 'Le transporteur répertorie les deux localités, mais le répertoire ne confirme pas de trajet entre elles.',
    route: 'Trajet', mode: 'Type de transport', fare: 'Tarif publié', varies: 'Variable; vérifier auprès du transporteur', unknownFare: 'Non publié', duration: 'Durée du trajet', durationUnknown: 'Non disponible dans les données vérifiées',
    scheduled: 'Horaire / trajet fixe', reservation: 'Service sur réservation ou à la demande', booking: 'Modalités de réservation', bookingLink: 'Information de réservation', schedule: 'Source du trajet ou de l’horaire',
    dateNote: 'Les horaires à la date choisie et la disponibilité en temps réel ne sont pas vérifiés ici. Confirmez les jours, heures, places et réservations auprès du transporteur.',
    coverageNote: 'Les correspondances indiquent une couverture documentée ou des arrêts; elles ne garantissent pas un trajet disponible à cette date.',
    leg: 'Segment', change: 'Correspondance à', source: 'Source officielle', searchAgain: 'Nouvelle recherche',
  },
} as const;

const modeName = (mode: string, lang: Lang) => lang === 'en' ? mode : ({'Local bus':'Autobus local','Intercity bus':'Autobus interurbain','Community transport':'Transport communautaire','On-demand':'Sur demande','Accessible transport':'Transport accessible','Rail':'Train','Ferry':'Traversier'} as Record<string,string>)[mode] || mode;
const statusClass = (status: string) => status === 'confirmed' ? 'confirmed' : status === 'nearby' ? 'possible' : 'unverified';

export default function JourneySearch({ lang }: { lang: Lang }) {
  const t = text[lang];
  const [originText, setOriginText] = useState('');
  const [destinationText, setDestinationText] = useState('');
  const [travelDate, setTravelDate] = useState('');
  const [searched, setSearched] = useState(false);
  const [error, setError] = useState('');
  const origin = useMemo(() => communities.find(c => c.name.toLocaleLowerCase() === originText.trim().toLocaleLowerCase()), [originText]);
  const destination = useMemo(() => communities.find(c => c.name.toLocaleLowerCase() === destinationText.trim().toLocaleLowerCase()), [destinationText]);
  const options = useMemo(() => origin && destination ? findJourneys(origin, destination) : [], [origin, destination]);

  const submit = () => {
    setSearched(false);
    if (!origin || !destination) { setError(t.choose); return; }
    if (origin.id === destination.id) { setError(t.same); return; }
    setError('');
    setSearched(true);
  };
  const swap = () => { setOriginText(destinationText); setDestinationText(originText); setSearched(false); setError(''); };
  const today = new Date();
  const minDate = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
  const providerName = (provider: { name: string; nameFr?: string }) => lang === 'fr' ? provider.nameFr || provider.name : provider.name;
  const formatFare = (amount: number | null) => amount === null ? t.varies : new Intl.NumberFormat(lang === 'fr' ? 'fr-CA' : 'en-CA', { style: 'currency', currency: 'CAD' }).format(amount);

  return <main className="page-main journey-page">
    <div className="page-title"><span className="eyebrow">{lang === 'fr' ? 'PLANIFIER UN DÉPLACEMENT' : 'PLAN A TRIP'}</span><h1>{t.title}</h1><p>{t.sub}</p></div>
    <section className="journey-search-panel" aria-label={t.title}>
      <div className="journey-inputs">
        <label className="journey-field"><span>{t.origin}</span><span className="journey-input"><MapPin size={17}/><input list="journey-communities" value={originText} onChange={e => { setOriginText(e.target.value); setSearched(false); }} placeholder={lang === 'fr' ? 'Ex. Moncton' : 'e.g. Moncton'} aria-label={t.origin}/></span></label>
        <button className="journey-swap" onClick={swap} aria-label={t.swap} title={t.swap}><ArrowLeftRight size={19}/></button>
        <label className="journey-field"><span>{t.destination}</span><span className="journey-input"><MapPin size={17}/><input list="journey-communities" value={destinationText} onChange={e => { setDestinationText(e.target.value); setSearched(false); }} placeholder={lang === 'fr' ? 'Ex. Fredericton' : 'e.g. Fredericton'} aria-label={t.destination}/></span></label>
      </div>
      <datalist id="journey-communities">{communities.map(community => <option key={community.id} value={community.name}/>)}</datalist>
      <div className="journey-search-bottom"><label className="journey-date"><span>{t.date}</span><span className="journey-input"><CalendarDays size={17}/><input type="date" aria-label={t.date} min={minDate} value={travelDate} onChange={e => setTravelDate(e.target.value)}/></span></label><button className="button button-primary" onClick={submit}><Search size={16}/>{t.search}<ArrowRight size={16}/></button></div>
      {error && <p className="journey-error" role="alert">{error}</p>}
    </section>

    {searched && origin && destination && <section className="journey-results" aria-live="polite">
      <div className="journey-results-heading"><div><span className="eyebrow">{origin.name} → {destination.name}{travelDate ? ` · ${travelDate}` : ''}</span><h2>{t.results}</h2></div><button className="reset-link" onClick={() => setSearched(false)}>{t.searchAgain}</button></div>
      <div className="notice-box journey-notice"><CalendarDays size={18}/><p>{t.dateNote} {t.coverageNote}</p></div>
      {options.length === 0 ? <div className="empty-state journey-empty"><Bus size={28}/><h3>{t.noResults}</h3><p>{t.noResultsHelp}</p></div> : <div className="journey-options">{options.map(option => <article className="journey-card" key={option.id}>
        <div className="journey-card-top"><span className={`journey-status ${statusClass(option.status)}`}>{option.status === 'confirmed' ? t.confirmed : option.status === 'nearby' ? t.possible : t.unverified}</span><span className="journey-travel-type">{option.legs.length > 1 ? `${option.legs.length} ${lang === 'fr' ? 'segments' : 'legs'}` : option.legs[0].provider.fixedRoute ? t.scheduled : t.reservation}</span></div>
        {option.legs.map((leg, index) => <div className="journey-leg" key={`${option.id}-${leg.provider.id}-${index}`}>
          {option.legs.length > 1 && <span className="eyebrow">{t.leg} {index + 1}</span>}
          <div className="journey-provider"><span className="provider-icon"><Bus size={18}/></span><div><h3>{providerName(leg.provider)}</h3><span>{modeName(leg.provider.mode, lang)}</span></div></div>
          <div className="journey-leg-path"><span>{leg.from}</span><ArrowRight size={15}/><span>{leg.to}</span></div>
          {leg.route && <><h4>{lang === 'fr' ? leg.route.nameFr : leg.route.name}</h4><p className="journey-stop-note">{lang === 'fr' ? leg.route.stopNoteFr : leg.route.stopNote}</p></>}
          <div className="journey-metrics"><div><span><Ticket size={14}/>{t.fare}</span><b>{leg.fare ? formatFare(leg.fare.amount) : t.unknownFare}</b></div><div><span><Clock3 size={14}/>{t.duration}</span><b>{t.durationUnknown}</b></div></div>
          <p className="journey-booking"><b>{t.booking}:</b> {lang === 'fr' ? leg.provider.bookingRequirementFr : leg.provider.bookingRequirement}</p>
          <div className="journey-links">{leg.provider.booking && <a href={leg.provider.booking} target="_blank" rel="noreferrer">{t.bookingLink}<ExternalLink size={14}/></a>}<a href={leg.route?.source ?? leg.provider.source} target="_blank" rel="noreferrer">{t.schedule}<ExternalLink size={14}/></a></div>
          {index < option.legs.length - 1 && <div className="journey-transfer"><MapPin size={14}/>{t.change}: {leg.to}</div>}
        </div>)}
        <p className="journey-option-note">{lang === 'fr' ? option.noteFr : option.note}</p>
      </article>)}</div>}
    </section>}
  </main>;
}
