import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api, { apiMessage } from '../../api/client.js';
import { useAuth } from '../../context/AuthContext.jsx';
import useFetch from '../../hooks/useFetch.js';

import Input, { Alert } from '../../components/Input.jsx';
import AddressFields, { EMPTY_ADDRESS, cleanAddress, validateAddress } from '../../components/AddressFields.jsx';
import { ErrorState, Spinner } from '../../components/States.jsx';
import { addDaysYMD, inr, prettyDate, prettySlot, todayYMD } from '../../utils/format.js';
import { readHint, clearHint } from '../../utils/bookingHint.js';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faCheck, faCloudSun, faSun, faMoon, faCircleCheck, faShieldHalved, faCreditCard,
  faScrewdriverWrench, faXmark, faMoneyBillWave, faCalendarDays, faLocationDot,
  faUsers, faTag, faGift,
} from '@fortawesome/free-solid-svg-icons';
const MAX_SERVICES = 5;

const unwrap = (res) => res?.data?.data ?? res?.data ?? {};

// A complete date inside the allowed booking window
const validDate = (d, min, max) => /^\d{4}-\d{2}-\d{2}$/.test(d || '') && d >= min && d <= max;

// Works whether the API returns { items }, { services } or a plain list
const listOf = (d) => {
  const x = d?.data ?? d ?? {};
  return Array.isArray(x.items) ? x.items : Array.isArray(x.services) ? x.services : Array.isArray(x) ? x : [];
};

const isAcService = (s) => /\bac\b|air.?condition/i.test(`${s?.name || ''} ${s?.category?.name || ''}`);

const goTo = (id) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });

const dayParts = (ymd) => {
  const d = new Date(`${ymd}T00:00:00`);
  return {
    wd: d.toLocaleDateString('en-IN', { weekday: 'short' }),
    day: d.getDate(),
    mon: d.toLocaleDateString('en-IN', { month: 'short' }),
  };
};

const PERIODS =[['Morning', faCloudSun], ['Afternoon', faSun], ['Evening', faMoon]]
const periodOf = (slot) => {
  const h = parseInt(String(slot).slice(0, 2), 10);
  return h < 12 ? 0 : h < 17 ? 1 : 2;
};

function Stepper({ steps }) {
  return (
    <ol className="mb-6 grid grid-cols-4 gap-2" aria-label="Booking steps">
      {steps.map((s, i) => (
        <li key={s.id}>
          <button type="button" onClick={() => goTo(s.id)} className="group w-full text-left">
            <span className={`block h-1.5 rounded-full transition-colors ${s.done ? 'bg-green-600' : 'bg-gray-200 group-hover:bg-brand/40'}`} />
            <span className="mt-2 flex items-center gap-1.5 text-xs font-bold sm:text-sm">
              <span
                className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] transition-colors ${
                  s.done ? 'bg-green-600 text-white' : 'bg-brand-tint text-brand-dark'
                }`}
              >
                {s.done ? <FontAwesomeIcon icon={faCheck} /> : i + 1}
              </span>
              <span className={`truncate ${s.done ? 'text-green-700' : 'text-gray-700'}`}>{s.label}</span>
            </span>
          </button>
        </li>
      ))}
    </ol>
  );
}

function Step({ id, n, title, hint, done, children }) {
  return (
    <section id={id} className="scroll-mt-24 rounded-2xl border border-line bg-white p-4 shadow-sm sm:p-6">
      <div className="mb-4 flex items-center gap-3">
        <span
          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-extrabold transition-colors ${
            done ? 'bg-green-600 text-white' : 'bg-brand-tint text-brand-dark'
          }`}
        >
          { done ? <FontAwesomeIcon icon={faCheck} /> : n}
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="text-lg font-extrabold sm:text-xl">{title}</h2>
          {hint && <p className="text-xs text-ink-muted">{hint}</p>}
        </div>
      </div>
      {children}
    </section>
  );
}

export default function Book() {
  const { serviceId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const svc = useFetch(`/services/${serviceId}`);
  const cfg = useFetch('/settings/public');
  const all = useFetch('/services', { limit: 100 });
  const related = useFetch(serviceId ? `/services/${serviceId}/related` : null);
  const saved = user?.addresses || [];

  const [ids, setIds] = useState([serviceId]);
  const [showPicker, setShowPicker] = useState(false);
  const [q, setQ] = useState('');
  const [listAll, setListAll] = useState(false);

  const [date, setDate] = useState('');
  const [slot, setSlot] = useState('');
  const [slotState, setSlotState] = useState({ loading: false, error: '', slots: null });
  const [slotReload, setSlotReload] = useState(0);
  const [addressId, setAddressId] = useState(saved.find((a) => a.isDefault)?._id || saved[0]?._id || 'new');
  const [addr, setAddr] = useState(EMPTY_ADDRESS);
  const [notes, setNotes] = useState('');
  const [payment, setPayment] = useState('cod');
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(null);
  const [booked, setBooked] = useState([]);

  const [couponOpen, setCouponOpen] = useState(false);
  const [couponCode, setCouponCode] = useState('');
  const [discount, setDiscount] = useState(0);
  const [couponMsg, setCouponMsg] = useState('');
  const [couponApplied, setCouponApplied] = useState(false);

  const [hint] = useState(() => readHint('ac'));
  const [useHint, setUseHint] = useState(true);

  const primary = svc.data?.service;
  const settings = cfg.data?.settings;
  const today = todayYMD();
  const maxDate = settings ? addDaysYMD(today, settings.maxAdvanceDays) : today;
  const dateOk = validDate(date, today, maxDate);

  const byId = useMemo(() => {
    const m = {};
    listOf(all.data).forEach((s) => { if (s?._id) m[s._id] = s; });
    (related.data?.items || []).forEach((s) => { if (s?._id) m[s._id] = { ...m[s._id], ...s }; });
    if (primary?._id) m[primary._id] = { ...m[primary._id], ...primary };
    return m;
  }, [all.data, related.data, primary]);

  const selected = ids.map((id) => byId[id]).filter(Boolean);
  const idsKey = selected.map((s) => s._id).join(',');
  const subtotal = selected.reduce((sum, s) => sum + (Number(s.basePrice) || 0), 0);
  const total = Math.max(0, subtotal - discount);
  const priciest = selected.reduce((m, s) => (!m || (s.basePrice || 0) > (m.basePrice || 0) ? s : m), null);
  const acService = selected.find(isAcService);
  const showHint = !!acService && !!hint;
  const hasEstimate = selected.some((s) => s.pricingType === 'estimate');
  const multi = selected.length > 1;

  useEffect(() => { setIds([serviceId]); setBooked([]); }, [serviceId]);

  // If one payment method is switched off in Settings, start on the other one
  useEffect(() => {
    if (!settings) return;
    if (payment === 'cod' && !settings.codEnabled && settings.onlineEnabled) setPayment('online');
    else if (payment === 'online' && !settings.onlineEnabled && settings.codEnabled) setPayment('cod');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [settings]);

  // Times that are free for ALL selected services at once
  useEffect(() => {
    if (!dateOk || !selected.length) {
      setSlotState({ loading: false, error: '', slots: null });
      return undefined;
    }
    let on = true;
    setSlotState({ loading: true, error: '', slots: null });
    Promise.all(selected.map((s) => api.get(`/services/${s._id}/slots`, { params: { date } })))
      .then((responses) => {
        if (!on) return;
        const lists = responses.map((r) => unwrap(r).slots || []);
        const merged = (lists[0] || []).map((first) => {
          const row = [first, ...lists.slice(1).map((l) => l.find((x) => x.slot === first.slot))];
          const blocked = row.find((x) => !x || !x.available);
          return {
            slot: first.slot,
            available: !blocked,
            reason: blocked ? (blocked.reason === 'full' ? 'full' : 'unavailable') : undefined,
          };
        });
        setSlotState({ loading: false, error: '', slots: merged });
      })
      .catch((e) => {
        if (on) setSlotState({ loading: false, error: e.response?.data?.message || apiMessage(e), slots: null });
      });
    return () => { on = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dateOk, date, idsKey, slotReload]);

  // A coupon belongs to one amount: drop it whenever the services change
  useEffect(() => {
    setCouponApplied(false);
    setDiscount(0);
    setCouponMsg('');
  }, [idsKey]);

  if (svc.loading || cfg.loading) return <div className="flex justify-center p-10"><Spinner /></div>;
  if (svc.error || cfg.error || !primary || !settings) {
    return (
      <div className="mx-auto max-w-3xl p-6">
        <ErrorState
          message={svc.error || cfg.error || 'Could not load this service'}
          onRetry={() => { svc.reload(); cfg.reload(); }}
        />
      </div>
    );
  }

  if (!primary.isAvailable && booked.length === 0) {
    return (
      <div className="mx-auto max-w-3xl p-6">
        <Alert>This service is currently unavailable.</Alert>
        <p className="mt-4"><Link className="underline" to="/services">Back to services</Link></p>
      </div>
    );
  }

  // ----- values used by the page -----
  const free = settings.cancellation?.freeHoursBefore;
  const fee = settings.cancellation?.feePercent;
  const cod = !!settings.codEnabled;
  const online = !!settings.onlineEnabled;
  const payOk = (payment === 'cod' && cod) || (payment === 'online' && online);
  const payText = cod && online ? 'Pay online or in cash' : cod ? 'Cash on service' : online ? 'Pay online' : 'Payment chosen at booking';

  const addrErrs = addressId === 'new' ? (validateAddress(addr) || {}) : {};
  const addrValid = Object.keys(addrErrs).length === 0;
  const timeDone = dateOk && !!slot;

  const steps = [
    { id: 'step-services', label: 'Services', done: selected.length > 0 },
    { id: 'step-time', label: 'Date & time', done: timeDone },
    { id: 'step-address', label: 'Address', done: addrValid },
    { id: 'step-pay', label: 'Payment', done: payOk },
  ];

  const todo = [];
  if (!dateOk) todo.push('Choose a date');
  else if (!slot) todo.push('Pick a time slot');
  if (!addrValid) todo.push('Fill in the address');
  if (!payOk) todo.push('Choose a payment method');

  const dayChips = Array.from({ length: 7 }, (_, i) => addDaysYMD(today, i)).filter((d) => d <= maxDate);
  const chosenAddress = saved.find((a) => a._id === addressId);
  const mergedSlots = slotState.slots;

  // ----- choosing services -----
  const canAddMore = ids.length < MAX_SERVICES;
  const resetChoice = () => { setSlot(''); setServerError(''); };
  const addService = (id) => {
    if (!canAddMore || ids.includes(id)) return;
    setIds((cur) => [...cur, id]);
    resetChoice();
  };
  const removeService = (id) => {
    if (ids.length <= 1) return;
    setIds((cur) => cur.filter((x) => x !== id));
    resetChoice();
  };

  const term = q.trim().toLowerCase();
  const candidates = Object.values(byId)
    .filter((s) => s.isAvailable !== false && !ids.includes(s._id))
    .filter((s) => !term || `${s.name} ${s.category?.name || ''}`.toLowerCase().includes(term));
  const shownCandidates = term || listAll ? candidates : candidates.slice(0, 6);
  const suggestions = (related.data?.items || []).filter((x) => !ids.includes(x._id) && x.isAvailable !== false).slice(0, 3);

  // ----- coupon (applies to the most expensive service in the order) -----
  const applyCoupon = async () => {
    const code = couponCode.trim();
    if (!code || !priciest) return;
    try {
      const res = await api.post('/coupons/validate', { code, amount: priciest.basePrice });
      setDiscount(Number(res.data.data.discount) || 0);
      setCouponMsg(res.data.data.message);
      setCouponApplied(true);
    } catch (err) {
      setDiscount(0);
      setCouponApplied(false);
      setCouponMsg(err.response?.data?.message || 'Invalid coupon');
    }
  };
  const removeCoupon = () => {
    setCouponApplied(false);
    setCouponCode('');
    setDiscount(0);
    setCouponMsg('');
  };

  // Notes for one booking: the customer's notes, the AC calculator result for the AC service,
  // and a line naming the other services booked together
  const notesFor = (s) => {
    const together = multi
      ? `Booked together with: ${selected.filter((x) => x._id !== s._id).map((x) => x.name).join(', ')}.`.slice(0, 140)
      : '';
    const parts = [];
    if (notes.trim()) parts.push(notes.trim());
    if (showHint && useHint && isAcService(s)) parts.push(hint.text);
    const room = 500 - (together ? together.length + 1 : 0);
    return [parts.join('\n').slice(0, Math.max(0, room)), together].filter(Boolean).join('\n').slice(0, 500);
  };

  // ----- submit: one booking per service, all with the same slot and address -----
  const submit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!date) errs.date = 'Choose a date';
    else if (!dateOk) errs.date = `Choose a date between ${today} and ${maxDate}`;
    if (dateOk && !slot) errs.slot = 'Choose a time slot';
    if (addressId === 'new') Object.assign(errs, addrErrs);
    setErrors(errs);
    if (Object.keys(errs).length) {
      setTimeout(() => goTo(errs.date || errs.slot ? 'step-time' : 'step-address'), 0);
      return;
    }
    if (selected.some((s) => s.isAvailable === false)) {
      setServerError('Remove the unavailable service to continue.');
      goTo('step-services');
      return;
    }

    setBusy(true);
    setServerError('');

    const done = [];
    let failure = null;
    for (let idx = 0; idx < selected.length; idx += 1) {
      const s = selected[idx];
      setProgress({ i: idx + 1, n: selected.length, name: s.name });
      try {
        const n = notesFor(s);
        const payload = {
          serviceId: s._id,
          date,
          slot,
          paymentMethod: payment,
          ...(n && { notes: n }),
          ...(addressId === 'new' ? { address: cleanAddress(addr) } : { addressId }),
          ...(couponApplied && priciest?._id === s._id && { couponCode: couponCode.trim() }),
        };
        const { data } = await api.post('/bookings', payload);
        const b = data.data.booking;
        done.push({ _id: b._id, bookingNo: b.bookingNo, name: s.name, price: Number(s.basePrice) || 0, serviceId: s._id });
      } catch (err) {
        failure = {
          name: s.name,
          status: err.response?.status,
          message: err.response?.data?.errors?.[0]?.message || apiMessage(err),
        };
        break; // stop at the first problem, so we never leave a half-finished mess
      }
    }
    setBusy(false);
    setProgress(null);

    if (done.some((d) => selected.find((s) => s._id === d.serviceId && isAcService(s)))) clearHint();

    const everything = [...booked, ...done];

    if (done.length === 0) {
      setServerError(failure.message);
      if (failure.status === 409) { setSlot(''); setSlotReload((n) => n + 1); }
   goTo('step-services');
      return;
    }

    if (!failure) {
      if (everything.length === 1) {
        navigate(`/customer/bookings/${everything[0]._id}`, { state: { created: true } });
      } else {
        navigate('/customer/booked', { state: { bookings: everything, date, slot } });
      }
      return;
    }

    // Some were booked, one failed: keep the rest so the customer can pick another time
    setBooked(everything);
    setIds((cur) => cur.filter((id) => !done.some((d) => d.serviceId === id)));
    setSlot('');
    if (failure.status === 409) setSlotReload((n) => n + 1);
    setServerError(
      `${done.length === 1 ? 'One service was' : `${done.length} services were`} booked. ` +
      `${failure.name} could not be booked: ${failure.message} Choose another time for the rest and confirm again.`
    );
   goTo('step-services');
  };

  const first = selected[0] || primary;

  return (
    <div className="relative mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 sm:py-10 lg:px-8">
      {/* Header */}
      <div className="mb-6 overflow-hidden rounded-2xl bg-gradient-to-r from-brand-dark to-brand text-white shadow-sm">
        <div className="px-5 py-6 sm:px-8 sm:py-8">
          <p className="text-xs font-bold uppercase tracking-widest text-white/70">Book online</p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl lg:text-4xl">
            {multi ? `Book ${selected.length} services` : first.name}
          </h1>
          <ul className="mt-4 flex flex-wrap gap-2 text-xs font-semibold">
            <li className="rounded-full bg-white/15 px-3 py-1.5"><FontAwesomeIcon icon={faCircleCheck} className="mr-1.5" /> Approved technicians</li>
            {free != null && <li className="rounded-full bg-white/15 px-3 py-1.5"><FontAwesomeIcon icon={faShieldHalved} className="mr-1.5" /> Free cancellation until {free} hours before</li>}
            <li className="rounded-full bg-white/15 px-3 py-1.5"><FontAwesomeIcon icon={faCreditCard} className="mr-1.5" />{payText}</li>
          </ul>
        </div>
      </div>

      <Stepper steps={steps} />

      {booked.length > 0 && (
        <div role="status" className="mb-5 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-900">
          <p className="font-bold">Already booked:</p>
          <ul className="mt-1 space-y-1">
            {booked.map((b) => (
              <li key={b._id}>
              <FontAwesomeIcon icon={faCheck} className="mr-1.5" />{b.name} ({b.bookingNo}){' '}
                <Link to={`/customer/bookings/${b._id}`} className="font-semibold underline underline-offset-4">View</Link>
              </li>
            ))}
          </ul>
        </div>
      )}

      <form
        onSubmit={submit}
        noValidate
        className="grid grid-cols-1 items-start gap-5 sm:gap-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-8"
      >
        <div className="flex min-w-0 flex-col gap-4 sm:gap-5">
          {serverError && <Alert>{serverError}</Alert>}

          {/* 1. Services */}
          <Step id="step-services" n={1} title="Your services" done={selected.length > 0} hint={`${selected.length} of ${MAX_SERVICES} selected`}>
            <ul className="flex flex-col gap-2">
              {selected.map((s) => (
                <li key={s._id} className="flex items-center gap-3 rounded-xl border border-line bg-gray-50 p-3 transition-shadow hover:shadow-sm">
                  {s.image ? (
                    <img src={s.image} alt="" className="h-14 w-14 shrink-0 rounded-lg object-cover" />
                  ) : (
                    <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg bg-brand-tint text-2xl" aria-hidden="true"><FontAwesomeIcon icon={faScrewdriverWrench} /></span>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-bold">{s.name}</p>
                    <p className="text-xs text-ink-muted">
                      {s.category?.name ? `${s.category.name} · ` : ''}
                      {s.durationMins ? `About ${s.durationMins} min · ` : ''}
                      {s.pricingType === 'fixed' ? 'Fixed' : 'Estimate'}
                    </p>
                  </div>
                  <p className="shrink-0 text-right font-extrabold text-brand-dark">
                    {s.pricingType === 'fixed' ? '' : <span className="block text-[10px] font-semibold text-ink-muted">from</span>}
                    {inr(s.basePrice)}
                  </p>
                  {selected.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeService(s._id)}
                      aria-label={`Remove ${s.name}`}
                      className="shrink-0 rounded-full px-2.5 py-1.5 text-sm font-semibold text-red-600 hover:bg-red-50"
                    >
                      <FontAwesomeIcon icon={faXmark} />
                    </button>
                  )}
                </li>
              ))}
            </ul>

            {canAddMore ? (
              <div className="mt-4">
                <button
                  type="button"
                  onClick={() => setShowPicker((v) => !v)}
                  aria-expanded={showPicker}
                  className="inline-flex items-center gap-2 rounded-full border border-brand px-4 py-2 text-sm font-bold text-brand transition-colors hover:bg-brand-tint"
                >
                  <span aria-hidden="true">{showPicker ? '−' : '+'}</span> {showPicker ? 'Hide services' : 'Add another service'}
                </button>

                {showPicker && (
                  <div className="mt-3 rounded-xl border border-line p-3 sm:p-4">
                    <label htmlFor="svc-search" className="sr-only">Search services</label>
                    <input
                      id="svc-search"
                      type="search"
                      value={q}
                      onChange={(e) => setQ(e.target.value)}
                      placeholder="Search a service, e.g. plumbing"
                      className="min-h-[44px] w-full rounded-lg border border-line-strong px-3 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/20"
                    />

                    {all.loading && !candidates.length ? (
                      <p className="mt-3 text-sm text-ink-muted">Loading services…</p>
                    ) : shownCandidates.length === 0 ? (
                      <p className="mt-3 text-sm text-ink-muted">
                        {term ? 'No matching services.' : 'No other services are available right now.'}
                      </p>
                    ) : (
                      <ul className="mt-3 flex flex-col gap-2">
                        {shownCandidates.map((s) => (
                          <li key={s._id} className="flex items-center justify-between gap-3 rounded-lg border border-line p-3">
                            <div className="min-w-0">
                              <p className="truncate text-sm font-bold">{s.name}</p>
                              <p className="text-xs text-ink-muted">
                                {s.category?.name ? `${s.category.name} · ` : ''}
                                {s.pricingType === 'fixed' ? '' : 'From '}{inr(s.basePrice)}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => addService(s._id)}
                              className="shrink-0 rounded-full bg-brand px-4 py-1.5 text-sm font-bold text-white hover:bg-brand-dark"
                            >
                              Add
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}

                    {!term && !listAll && candidates.length > 6 && (
                      <button
                        type="button"
                        onClick={() => setListAll(true)}
                        className="mt-3 text-sm font-semibold text-brand underline underline-offset-4"
                      >
                        Show all {candidates.length} services
                      </button>
                    )}
                  </div>
                )}
              </div>
            ) : (
              <p className="mt-3 text-xs text-ink-muted">You can book up to {MAX_SERVICES} services at once.</p>
            )}

            {suggestions.length > 0 && canAddMore && (
              <div className="mt-5 border-t border-line pt-4">
                <p className="mb-2 text-xs font-extrabold uppercase tracking-wider text-ink-muted">Often booked together</p>
                <div className="flex flex-wrap gap-2">
                  {suggestions.map((x) => (
                    <button
                      key={x._id}
                      type="button"
                      onClick={() => addService(x._id)}
                      className="inline-flex items-center gap-2 rounded-full border border-line-strong bg-white px-3 py-1.5 text-sm font-semibold transition-colors hover:border-brand hover:bg-brand-tint"
                    >
                      <span className="text-brand" aria-hidden="true">+</span>
                      {x.name}
                      <span className="text-xs font-normal text-ink-muted">{inr(x.basePrice)}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </Step>

          {/* 2. Date and time */}
          <Step
            id="step-time"
            n={2}
            title="Date and time"
            done={timeDone}
            hint={multi ? 'One visit time for all your services' : 'Choose when the technician should arrive'}
          >
            <p className="mb-2 text-sm font-semibold text-ink-muted">Pick a day</p>
            <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-2">
              {dayChips.map((d, i) => {
                const p = dayParts(d);
                const on = date === d;
                return (
                  <button
                    key={d}
                    type="button"
                    aria-pressed={on}
                    onClick={() => { setDate(d); setSlot(''); }}
                    className={`flex min-w-[78px] shrink-0 flex-col items-center rounded-xl border px-3 py-2.5 transition-colors ${
                      on ? 'border-brand bg-brand text-white shadow-sm' : 'border-line bg-white hover:border-brand hover:bg-brand-tint'
                    }`}
                  >
                    <span className={`text-[11px] font-bold uppercase tracking-wide ${on ? 'text-white/80' : 'text-ink-muted'}`}>
                      {i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : p.wd}
                    </span>
                    <span className="text-xl font-extrabold leading-tight">{p.day}</span>
                    <span className={`text-xs ${on ? 'text-white/80' : 'text-ink-muted'}`}>{p.mon}</span>
                  </button>
                );
              })}
            </div>

            <div className="mt-3 max-w-xs">
              <Input
                label="Or choose another date"
                type="date"
                min={today}
                max={maxDate}
                value={date}
                onChange={(e) => { setDate(e.target.value); setSlot(''); }}
                error={errors.date}
              />
            </div>
            {date && !dateOk && (
              <p className="mt-2 text-sm text-ink-muted">Enter a full date between {today} and {maxDate}.</p>
            )}

            {dateOk && (
              <fieldset className="mt-5">
                <legend className="mb-2 text-sm font-semibold text-ink-muted">
                  Time slot {multi && <span className="font-normal">(free for all {selected.length} services)</span>}
                </legend>

                {slotState.loading && (
                  <div role="status" className="grid grid-cols-2 gap-2 sm:grid-cols-4" aria-label="Checking availability">
                    {[0, 1, 2, 3].map((i) => <div key={i} className="h-[46px] animate-pulse rounded-xl bg-gray-100" />)}
                  </div>
                )}
                {slotState.error && <p role="alert" className="text-red-800">{slotState.error}</p>}

                {mergedSlots && PERIODS.map(([label, icon], pi) => {
                  const list = mergedSlots.filter((s) => periodOf(s.slot) === pi);
                  if (!list.length) return null;
                  const freeCount = list.filter((s) => s.available).length;
                  return (
                    <div key={label} className="mb-4 last:mb-0">
                      <p className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-ink-muted">
                       <FontAwesomeIcon icon={icon} />{label}
                        <span className="font-normal normal-case">· {freeCount} free</span>
                      </p>
                      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                        {list.map((s) => (
                          <button
                            key={s.slot}
                            type="button"
                            disabled={!s.available}
                            aria-pressed={slot === s.slot}
                            onClick={() => setSlot(s.slot)}
                            className={`min-h-[46px] rounded-xl border px-2 py-2 text-sm font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 ${
                              slot === s.slot
                                ? 'scale-[1.02] border-brand bg-brand text-white shadow-sm'
                                : 'border-line bg-white hover:border-brand hover:bg-brand-tint'
                            } disabled:cursor-not-allowed disabled:opacity-50`}
                          >
                            {prettySlot(s.slot)}
                            {!s.available && (
                              <span className="block text-xs font-normal">{s.reason === 'full' ? 'Full' : 'Not available'}</span>
                            )}
                          </button>
                        ))}
                      </div>
                    </div>
                  );
                })}

                {mergedSlots && !mergedSlots.some((s) => s.available) && (
                  <p className="mt-2 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">
                    {multi
                      ? 'No time is free for all of these services on this date. Try another date.'
                      : 'No time is free on this date. Try another date.'}
                  </p>
                )}
                {errors.slot && <p className="mt-2 text-sm font-semibold text-red-700">{errors.slot}</p>}
              </fieldset>
            )}
          </Step>

          {/* 3. Address */}
          <Step id="step-address" n={3} title="Service address" done={addrValid} hint="Where should the technician come?">
            {saved.length > 0 && (
              <div role="radiogroup" aria-label="Saved addresses" className="grid gap-2 sm:grid-cols-2">
                {saved.map((a) => {
                  const on = addressId === a._id;
                  return (
                    <label
                      key={a._id}
                      className={`flex cursor-pointer gap-3 rounded-xl border p-3 transition-colors ${
                        on ? 'border-brand bg-brand-tint/50 ring-1 ring-brand' : 'border-line hover:border-brand'
                      }`}
                    >
                      <input type="radio" name="address" className="sr-only" checked={on} onChange={() => setAddressId(a._id)} />
                      <span
                        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${
                          on ? 'border-brand' : 'border-gray-300'
                        }`}
                        aria-hidden="true"
                      >
                        {on && <span className="h-2.5 w-2.5 rounded-full bg-brand" />}
                      </span>
                      <span className="min-w-0">
                        <span className="flex flex-wrap items-center gap-2 font-bold">
                          {a.label || 'Address'}
                          {a.isDefault && <span className="rounded-full bg-brand px-2 py-0.5 text-[10px] font-semibold text-white">Default</span>}
                        </span>
                        <span className="mt-0.5 block break-words text-sm text-ink-muted">
                          {[a.line1, a.line2, a.city, a.pincode].filter(Boolean).join(', ')}
                        </span>
                      </span>
                    </label>
                  );
                })}

                <label
                  className={`flex cursor-pointer items-center gap-3 rounded-xl border border-dashed p-3 transition-colors ${
                    addressId === 'new' ? 'border-brand bg-brand-tint/50 ring-1 ring-brand' : 'border-line-strong hover:border-brand'
                  }`}
                >
                  <input type="radio" name="address" className="sr-only" checked={addressId === 'new'} onChange={() => setAddressId('new')} />
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-tint text-brand-dark" aria-hidden="true">+</span>
                  <span className="font-bold">Use a new address</span>
                </label>
              </div>
            )}

            {addressId === 'new' && (
              <div className={saved.length > 0 ? 'mt-4' : ''}>
                <AddressFields value={addr} onChange={setAddr} errors={errors} />
              </div>
            )}
          </Step>

          {/* 4. Notes and payment */}
          <Step id="step-pay" n={4} title="Notes and payment" done={payOk}>
            {showHint && (
              <label className="mb-4 flex items-start gap-3 rounded-lg border border-brand/20 bg-brand-tint p-3 text-sm">
                <input type="checkbox" checked={useHint} onChange={(e) => setUseHint(e.target.checked)} className="mt-1" />
                <span className="text-brand-dark">
                  <strong>Send my AC calculator result to the {acService.name} technician:</strong> {hint.text}
                </span>
              </label>
            )}

            <label htmlFor="notes" className="mb-1 block text-sm font-semibold text-ink-muted">
              Notes for the technician{multi ? 's' : ''} (optional)
            </label>
            <textarea
              id="notes"
              rows={3}
              maxLength={300}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Ring the bell twice, the AC is in the bedroom"
              className="mb-1 w-full rounded-[10px] border border-[#AEB9B6] bg-white px-3 py-2"
            />
            <p className="mb-5 text-right text-xs text-ink-muted">{notes.length}/300</p>

            <fieldset>
              <legend className="mb-2 text-sm font-semibold text-ink-muted">How would you like to pay?</legend>
              <div role="radiogroup" className="grid gap-2 sm:grid-cols-2">
                {[
                  ['cod', faMoneyBillWave, 'Cash on service', 'Pay the technician after the job.', cod],
                  ['online', faCreditCard, 'Pay online', 'Pay securely online with Razorpay.', online],
                ].map(([val, icon, title, text, enabled]) => {
                  const on = payment === val;
                  return (
                    <label
                      key={val}
                      className={`flex gap-3 rounded-xl border p-3 transition-colors ${
                        !enabled
                          ? 'cursor-not-allowed border-line bg-gray-50 opacity-60'
                          : on
                            ? 'cursor-pointer border-brand bg-brand-tint/50 ring-1 ring-brand'
                            : 'cursor-pointer border-line hover:border-brand'
                      }`}
                    >
                      <input
                        type="radio"
                        name="pay"
                        value={val}
                        className="sr-only"
                        checked={on}
                        disabled={!enabled}
                        onChange={() => setPayment(val)}
                      />
                      <span className="text-2xl" aria-hidden="true"><FontAwesomeIcon icon={icon} /></span>
                      <span className="min-w-0">
                        <span className="block font-bold">{title}</span>
                        <span className="block text-sm text-ink-muted">{enabled ? text : 'Not available right now'}</span>
                      </span>
                    </label>
                  );
                })}
              </div>
              {payment === 'online' && hasEstimate && (
                <p className="mt-3 rounded-lg bg-gray-50 p-3 text-sm text-ink-muted">
                  For estimate services you will pay online after the job, once the final amount is confirmed.
                </p>
              )}
            </fieldset>
          </Step>
        </div>

        {/* ================= Summary ================= */}
        <aside className="lg:sticky lg:top-6" aria-label="Booking summary">
          <div className="overflow-hidden rounded-2xl border border-line bg-white shadow-lg">
            <div className="bg-brand-dark px-5 py-3 text-xs font-bold uppercase tracking-widest text-white/80">Booking summary</div>

            <div className="p-5 sm:p-6">
              <ul className="space-y-2">
                {selected.map((s) => (
                  <li key={s._id} className="flex items-start justify-between gap-3 text-sm">
                    <span className="min-w-0 font-semibold">{s.name}</span>
                    <span className="shrink-0 font-semibold">{inr(s.basePrice)}</span>
                  </li>
                ))}
              </ul>

              {(dateOk || slot || chosenAddress || (addressId === 'new' && addr.city)) && (
                <ul className="mt-4 space-y-1.5 rounded-xl bg-gray-50 p-3 text-xs text-gray-700">
                  {dateOk && <li><FontAwesomeIcon icon={faCalendarDays} className="mr-1.5" /> {prettyDate(date)}{slot ? `, ${prettySlot(slot)}` : ''}</li>}
                  {chosenAddress && <li className="break-words"><FontAwesomeIcon icon={faLocationDot} className="mr-1.5" /> {[chosenAddress.line1, chosenAddress.city].filter(Boolean).join(', ')}</li>}
                  {addressId === 'new' && addr.city && <li className="break-words"><FontAwesomeIcon icon={faLocationDot} className="mr-1.5" /> {[addr.line1, addr.city].filter(Boolean).join(', ')}</li>}
                  {multi && <li><FontAwesomeIcon icon={faUsers} className="mr-1.5" /> {selected.length} technicians, one visit time</li>}
                </ul>
              )}

              {/* Coupon */}
              <div className="mt-4 border-t border-line pt-4">
                {couponApplied ? (
                  <div className="flex items-center justify-between gap-3 rounded-lg bg-green-50 px-3 py-2 text-sm">
                    <span className="min-w-0 font-semibold text-green-800"><FontAwesomeIcon icon={faTag} className="mr-1.5" /> {couponCode} applied</span>
                    <button type="button" onClick={removeCoupon} className="shrink-0 font-semibold text-green-800 underline underline-offset-4">
                      Remove
                    </button>
                  </div>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => setCouponOpen((v) => !v)}
                      aria-expanded={couponOpen}
                      className="text-sm font-bold text-brand underline underline-offset-4 hover:text-brand-dark"
                    >
                      <FontAwesomeIcon icon={faTag} className="mr-1.5" /> Have a coupon code?
                    </button>
                    {couponOpen && (
                      <div className="mt-3">
                        <div className="flex gap-2">
                          <label htmlFor="coupon" className="sr-only">Coupon code</label>
                          <input
                            id="coupon"
                            type="text"
                            value={couponCode}
                            onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                            onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); applyCoupon(); } }}
                            placeholder="e.g. SAVE20"
                            className="min-h-[42px] min-w-0 flex-1 rounded-lg border border-line-strong bg-white px-3 text-sm uppercase focus:border-brand focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={applyCoupon}
                            className="shrink-0 rounded-lg border border-brand px-4 text-sm font-bold text-brand hover:bg-brand-tint"
                          >
                            Apply
                          </button>
                        </div>
                        {multi && (
                          <p className="mt-2 text-xs text-ink-muted">
                            With several services, a coupon applies to the most expensive one: {priciest?.name}.
                          </p>
                        )}
                      </div>
                    )}
                  </>
                )}
                {couponMsg && (
                  <p role="status" className={`mt-2 text-sm font-semibold ${discount > 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {couponMsg}
                  </p>
                )}
              </div>

              {/* Totals */}
              <div className="mt-4 border-t border-line pt-4">
                <div className="mb-2 flex items-center justify-between text-sm">
                  <span className="text-gray-600">{multi ? 'Subtotal' : 'Amount'}</span>
                  <span className="font-semibold">{inr(subtotal)}</span>
                </div>
                {discount > 0 && (
                  <div className="mb-2 flex items-center justify-between text-sm text-green-600">
                    <span>Discount</span>
                    <span className="font-semibold">- {inr(discount)}</span>
                  </div>
                )}
                <div className="flex items-center justify-between border-t border-line pt-3">
                  <span className="text-base font-bold">{hasEstimate ? 'Estimated total' : 'You pay'}</span>
                  <span className="text-2xl font-extrabold text-brand-dark">{inr(total)}</span>
                </div>
                {discount > 0 && (
                  <p className="mt-2 inline-block rounded-full bg-green-100 px-3 py-1 text-xs font-bold text-green-800">
                    <FontAwesomeIcon icon={faGift} className="mr-1.5" /> You save {inr(discount)}
                  </p>
                )}
              </div>

              {hasEstimate && (
                <p className="mt-3 text-xs text-ink-muted">Your technician confirms the final amount after the job.</p>
              )}
              {multi && (
                <p className="mt-2 text-xs text-ink-muted">Each service becomes its own booking with its own booking number.</p>
              )}

              {/* What is left */}
              {todo.length > 0 && !busy && (
                <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3" aria-live="polite">
                  <p className="text-xs font-bold text-amber-900">Still to do</p>
                  <ul className="mt-1 space-y-0.5 text-xs text-amber-900">
                    {todo.map((t) => <li key={t}>• {t}</li>)}
                  </ul>
                </div>
              )}

              {busy && progress && (
                <div className="mt-4" role="status" aria-live="polite">
                  <div className="h-1.5 overflow-hidden rounded-full bg-gray-100">
                    <div
                      className="h-full rounded-full bg-brand transition-all duration-500"
                      style={{ width: `${Math.round(((progress.i - 0.5) / progress.n) * 100)}%` }}
                    />
                  </div>
                  <p className="mt-1.5 text-xs text-ink-muted">Booking {progress.i} of {progress.n}: {progress.name}</p>
                </div>
              )}

              <button
                type="submit"
                disabled={busy || selected.length === 0 || !payOk}
                className="mt-4 flex min-h-[50px] w-full items-center justify-center gap-2 rounded-xl bg-brand px-4 text-sm font-bold text-white shadow-sm transition-colors hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-60"
              >
                {busy ? (
                  <>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" aria-hidden="true" />
                    {progress ? `Booking ${progress.i} of ${progress.n}…` : 'Booking…'}
                  </>
                ) : (
                  <>
                    {multi ? `Confirm ${selected.length} bookings` : 'Confirm booking'}
                    {!hasEstimate && <span className="opacity-80">· {inr(total)}</span>}
                  </>
                )}
              </button>

              {free != null && (
                <p className="mt-3 text-center text-xs text-ink-muted">
                  Free cancellation until {free} hours before your slot.
                  {fee != null && ` After that a ${fee}% fee applies.`}
                </p>
              )}
            </div>
          </div>
        </aside>
      </form>
    </div>
  );
}