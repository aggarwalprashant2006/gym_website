import { useState } from 'react';
import { api } from '../api/client';
import { fmtD, todayStr } from '../utils/format';
import { Banners } from '../components/Banners';
import { BatchesList, ConfirmButton, MemberTable, MessagesList, TabsBar } from '../components/DashboardWidgets';
import { TrainerCard } from '../components/TrainerCard';

export function TrainerDashboard({ state, session, onRefresh, onViewSite, onToast }) {
  const { config: g = {}, offers = [], holidays = [], trainers = [], members = [], batches = [], messages = [] } = state;
  const me = trainers.find((t) => t.id === session.id);

  const [tab, setTab] = useState('card');
  const [filter, setFilter] = useState('all');
  const [avail, setAvail] = useState({
    availability: me?.availability || 'available',
    timing: me?.timing || '',
    availNote: me?.availNote || '',
  });

  const [editOfferId, setEditOfferId] = useState(null);
  const [offerForm, setOfferForm] = useState({ title: '', code: '', validTill: '', color: 'red', detail: '' });
  const [contentForm, setContentForm] = useState({
    announcementActive: !!g.announcementActive,
    announcementTitle: g.announcementTitle || '',
    announcementText: g.announcementText || '',
    heroTitle: g.heroTitle || 'Ready to get stronger?',
    heroLine: g.heroLine || 'Start today.',
    trialText: g.trialText || '1-day free workout',
    tagline: g.tagline || '',
  });

  const mine = batches.filter((b) => b.trainerId === session.id);
  const openMsgs = messages.filter((m) => m.status !== 'DONE' && !m.reply).length;
  const tabs = [
    ['card', 'My Card'],
    ['content', 'Offers & Content', offers.length || ''],
    ['batches', 'My Batches', mine.length || ''],
    ['msgs', 'Messages', openMsgs || ''],
    ['members', 'Fee Status'],
  ];

  async function saveAvailability(e) {
    e.preventDefault();
    try {
      await api.updateAvailability(avail);
      onToast('Availability updated');
      await onRefresh();
    } catch (err) {
      onToast(err.message);
    }
  }

  async function saveOffer(e) {
    e.preventDefault();
    try {
      if (editOfferId) {
        await api.updateOffer(editOfferId, offerForm);
        onToast('Offer updated on website');
      } else {
        await api.createOffer(offerForm);
        onToast('Offer published to website');
      }
      setEditOfferId(null);
      setOfferForm({ title: '', code: '', validTill: '', color: 'red', detail: '' });
      await onRefresh();
    } catch (err) {
      onToast(err.message);
    }
  }

  async function removeOffer(id) {
    try {
      await api.deleteOffer(id);
      if (editOfferId === id) {
        setEditOfferId(null);
        setOfferForm({ title: '', code: '', validTill: '', color: 'red', detail: '' });
      }
      onToast('Offer removed from website');
      await onRefresh();
    } catch (err) {
      onToast(err.message);
    }
  }

  async function saveFeaturedContent(e) {
    e.preventDefault();
    try {
      await api.updateFeaturedContent(contentForm);
      onToast('Featured content published to website');
      await onRefresh();
    } catch (err) {
      onToast(err.message);
    }
  }

  return (
    <div className="mx-auto max-w-[1180px] px-4 pb-16">
      <Banners gym={g} holidays={holidays} />
      <TabsBar tabs={tabs} active={tab} onSelect={setTab} />

      <div className="mt-6 flex flex-col gap-5">
        {tab === 'card' && me && (
          <>
            <div className="flex flex-wrap items-end justify-between gap-3 border-b-2 border-gym-line pb-2.5">
              <h2 className="h-display text-3xl">Trainer Contact Card</h2>
            </div>
            <div className="grid grid-cols-1 items-start gap-5 md:grid-cols-2">
              <TrainerCard t={me} />
              <form onSubmit={saveAvailability} className="panel-gym flex flex-col gap-3.5">
                <h3 className="font-display text-xl font-black uppercase">My Availability</h3>
                <label className="flex flex-col gap-1.5 text-xs font-semibold text-gym-muted">
                  Current Status
                  <select
                    value={avail.availability}
                    onChange={(e) => setAvail({ ...avail, availability: e.target.value })}
                    className="input-gym"
                  >
                    <option value="available">Available</option>
                    <option value="busy">In Session</option>
                    <option value="off">Off Today</option>
                  </select>
                </label>
                <label className="flex flex-col gap-1.5 text-xs font-semibold text-gym-muted">
                  Available Hours
                  <input
                    maxLength={60}
                    placeholder="6–11 AM, 5–9 PM"
                    value={avail.timing}
                    onChange={(e) => setAvail({ ...avail, timing: e.target.value })}
                    className="input-gym"
                  />
                </label>
                <label className="flex flex-col gap-1.5 text-xs font-semibold text-gym-muted">
                  Note
                  <input
                    maxLength={80}
                    placeholder="Sunday off"
                    value={avail.availNote}
                    onChange={(e) => setAvail({ ...avail, availNote: e.target.value })}
                    className="input-gym"
                  />
                </label>
                <button type="submit" className="btn-3d">Update Availability</button>
                <p className="text-sm text-gym-muted">Visitors see this live status on the public Trainers section.</p>
              </form>
            </div>
          </>
        )}

        {tab === 'content' && (
          <>
            <div className="flex flex-wrap items-end justify-between gap-3 border-b-2 border-gym-line pb-2.5">
              <h2 className="h-display text-3xl">Live Offers &amp; Promotions</h2>
              <button type="button" onClick={onViewSite} className="btn-3d soft small">
                Preview Public Site
              </button>
            </div>
            <p className="text-sm text-gym-muted">
              Changes saved here persist in SQL and publish immediately to the public Home and Programs &amp; Plans pages.
            </p>

            <form onSubmit={saveOffer} className="panel-gym flex flex-col gap-3.5">
              <h3 className="font-display text-xl font-black uppercase">
                {editOfferId ? 'Edit Offer' : 'Add New Offer'}
              </h3>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <label className="flex flex-col gap-1.5 text-xs font-semibold text-gym-muted">
                  Offer Title
                  <input
                    required
                    maxLength={80}
                    placeholder="e.g. Summer Transformation Offer"
                    value={offerForm.title}
                    onChange={(e) => setOfferForm({ ...offerForm, title: e.target.value })}
                    className="input-gym"
                  />
                </label>
                <label className="flex flex-col gap-1.5 text-xs font-semibold text-gym-muted">
                  Promo Code (optional)
                  <input
                    maxLength={20}
                    placeholder="e.g. FIT20"
                    value={offerForm.code}
                    onChange={(e) => setOfferForm({ ...offerForm, code: e.target.value })}
                    className="input-gym"
                  />
                </label>
                <label className="flex flex-col gap-1.5 text-xs font-semibold text-gym-muted">
                  Valid Until (optional)
                  <input
                    type="date"
                    value={offerForm.validTill}
                    onChange={(e) => setOfferForm({ ...offerForm, validTill: e.target.value })}
                    className="input-gym"
                  />
                </label>
                <label className="flex flex-col gap-1.5 text-xs font-semibold text-gym-muted">
                  Banner Color
                  <select
                    value={offerForm.color}
                    onChange={(e) => setOfferForm({ ...offerForm, color: e.target.value })}
                    className="input-gym"
                  >
                    <option value="red">Red</option>
                    <option value="blue">Blue</option>
                    <option value="gold">Gold</option>
                    <option value="green">Green</option>
                  </select>
                </label>
                <label className="flex flex-col gap-1.5 text-xs font-semibold text-gym-muted sm:col-span-2 lg:col-span-4">
                  Offer Description
                  <input
                    required
                    maxLength={180}
                    placeholder="e.g. Join 3 months and get 2 personal training sessions free"
                    value={offerForm.detail}
                    onChange={(e) => setOfferForm({ ...offerForm, detail: e.target.value })}
                    className="input-gym"
                  />
                </label>
              </div>
              <div className="flex gap-2">
                <button type="submit" className="btn-3d">
                  {editOfferId ? 'Update Offer' : 'Add Offer'}
                </button>
                {editOfferId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditOfferId(null);
                      setOfferForm({ title: '', code: '', validTill: '', color: 'red', detail: '' });
                    }}
                    className="btn-3d soft"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>

            {offers.length ? (
              <div className="flex flex-col gap-3">
                {offers.map((o) => {
                  const expired = o.validTill && o.validTill < todayStr();
                  return (
                    <article key={o.id} className="panel-gym flex flex-wrap items-start justify-between gap-3">
                      <div className="flex flex-col gap-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                              expired ? 'bg-[#3a1715] text-[#ff7b72]' : 'bg-[#12301f] text-[#4fd18b]'
                            }`}
                          >
                            {expired ? 'Expired' : 'Live on site'}
                          </span>
                          {o.code && (
                            <span className="rounded-full bg-gym-surface3 px-2.5 py-0.5 text-xs font-semibold">
                              Code: {o.code}
                            </span>
                          )}
                          {o.validTill && <span className="text-xs text-gym-muted">Until {fmtD(o.validTill)}</span>}
                        </div>
                        <h3 className="font-display text-lg font-black uppercase">{o.title}</h3>
                        <p className="text-sm text-gym-muted">{o.detail}</p>
                      </div>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setEditOfferId(o.id);
                            setOfferForm({
                              title: o.title || '',
                              code: o.code || '',
                              validTill: o.validTill || '',
                              color: o.color || 'red',
                              detail: o.detail || '',
                            });
                          }}
                          className="btn-3d soft small"
                        >
                          Edit
                        </button>
                        <ConfirmButton onConfirm={() => removeOffer(o.id)} />
                      </div>
                    </article>
                  );
                })}
              </div>
            ) : (
              <div className="rounded-[14px] border-2 border-dashed border-gym-line p-6 text-center text-gym-muted">
                No promotions added yet. Use the form above to publish an offer.
              </div>
            )}

            <div className="mt-3 border-b-2 border-gym-line pb-2.5">
              <h2 className="h-display text-3xl">Featured Frontend Content &amp; Announcement</h2>
            </div>
            <form onSubmit={saveFeaturedContent} className="panel-gym flex flex-col gap-3.5">
              <label className="flex items-center gap-2.5 text-sm font-semibold text-gym-ink">
                <input
                  type="checkbox"
                  checked={contentForm.announcementActive}
                  onChange={(e) => setContentForm({ ...contentForm, announcementActive: e.target.checked })}
                  className="h-4 w-4 accent-[var(--accent)]"
                />
                Show featured announcement banner on public pages
              </label>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <label className="flex flex-col gap-1.5 text-xs font-semibold text-gym-muted">
                  Announcement Title
                  <input
                    maxLength={120}
                    value={contentForm.announcementTitle}
                    onChange={(e) => setContentForm({ ...contentForm, announcementTitle: e.target.value })}
                    className="input-gym"
                  />
                </label>
                <label className="flex flex-col gap-1.5 text-xs font-semibold text-gym-muted">
                  Hero Headline
                  <input
                    maxLength={80}
                    value={contentForm.heroTitle}
                    onChange={(e) => setContentForm({ ...contentForm, heroTitle: e.target.value })}
                    className="input-gym"
                  />
                </label>
                <label className="flex flex-col gap-1.5 text-xs font-semibold text-gym-muted">
                  Hero Accent Line
                  <input
                    maxLength={80}
                    value={contentForm.heroLine}
                    onChange={(e) => setContentForm({ ...contentForm, heroLine: e.target.value })}
                    className="input-gym"
                  />
                </label>
                <label className="flex flex-col gap-1.5 text-xs font-semibold text-gym-muted">
                  Free Trial Badge Text
                  <input
                    maxLength={80}
                    value={contentForm.trialText}
                    onChange={(e) => setContentForm({ ...contentForm, trialText: e.target.value })}
                    className="input-gym"
                  />
                </label>
                <label className="flex flex-col gap-1.5 text-xs font-semibold text-gym-muted sm:col-span-2">
                  Announcement Message
                  <input
                    maxLength={255}
                    value={contentForm.announcementText}
                    onChange={(e) => setContentForm({ ...contentForm, announcementText: e.target.value })}
                    className="input-gym"
                  />
                </label>
                <label className="flex flex-col gap-1.5 text-xs font-semibold text-gym-muted sm:col-span-2">
                  Public Tagline
                  <input
                    maxLength={160}
                    value={contentForm.tagline}
                    onChange={(e) => setContentForm({ ...contentForm, tagline: e.target.value })}
                    className="input-gym"
                  />
                </label>
              </div>
              <div>
                <button type="submit" className="btn-3d">Publish to Website</button>
              </div>
            </form>
          </>
        )}

        {tab === 'batches' && (
          <>
            <div className="border-b-2 border-gym-line pb-2.5">
              <h2 className="h-display text-3xl">Assigned Batches</h2>
            </div>
            <BatchesList batches={mine} trainers={trainers} members={members} />
          </>
        )}

        {tab === 'msgs' && (
          <>
            <div className="border-b-2 border-gym-line pb-2.5">
              <h2 className="h-display text-3xl">Member Messages</h2>
            </div>
            <MessagesList
              messages={messages}
              trainers={trainers}
              canReply
              onReply={async (id, text) => {
                try {
                  await api.replyMessage(id, text);
                  onToast('Reply sent');
                  await onRefresh();
                } catch (err) {
                  onToast(err.message);
                }
              }}
              onResolve={async (id) => {
                try {
                  await api.resolveMessage(id);
                  onToast('Marked as resolved');
                  await onRefresh();
                } catch (err) {
                  onToast(err.message);
                }
              }}
            />
          </>
        )}

        {tab === 'members' && (
          <>
            <div className="border-b-2 border-gym-line pb-2.5">
              <h2 className="h-display text-3xl">Member Fee Status</h2>
            </div>
            <MemberTable members={members} batches={batches} filter={filter} onFilter={setFilter} />
          </>
        )}
      </div>
    </div>
  );
}
