import { useEffect, useState } from 'react';
import { useAppContext } from '../../context/AppContext';
import { adminService, AdminApiError } from '../../services/adminService';
import type { ApiRaghavData } from '../../services/adminService';
import { AdminButton, EmptyState } from '../components/SharedControls';
import { formatDateTime } from '../adminUtils';
import styles from './AdminPages.module.css';

const CONSULTATION_TYPES = ['chat', 'voice', 'video'] as const;
const splitList = (s: string) => s.split(',').map(x => x.trim()).filter(Boolean);

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

interface ProfileForm {
  title: string;
  bio: string;
  avatar: string;
  experienceYears: string;
  languages: string;
  categories: string;
  expertise: string;
  consultationTypes: string[];
  chatPrice: string;
  callPrice: string;
  videoPrice: string;
}

function dataToForm(p: ApiRaghavData['profile']): ProfileForm {
  return {
    title: p.title, bio: p.bio, avatar: p.avatar, experienceYears: String(p.experienceYears),
    languages: p.languages.join(', '), categories: p.categories.join(', '), expertise: p.expertise.join(', '),
    consultationTypes: p.consultationTypes,
    chatPrice: String(p.chatPrice), callPrice: String(p.callPrice), videoPrice: String(p.videoPrice),
  };
}

// A separate 'raghav' section (toggleable per staff account, unlike the
// ADMIN-only Featured Astrologer panel that picks WHO this is) — content
// management for whichever astrologer is currently Featured: their
// profile/bio, a photo gallery, and their scheduled 1:1 "meetings" (the same
// consultation_slots the Astrologers page's generic slot routes use, scoped
// here automatically to the Featured astrologer so a 'raghav'-only staff
// account never needs general astrologer-management access).
export default function RaghavPage() {
  const { t, logAdminAction } = useAppContext();
  const [data, setData] = useState<ApiRaghavData | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const [profileForm, setProfileForm] = useState<ProfileForm | null>(null);
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileError, setProfileError] = useState('');
  const [profileSaved, setProfileSaved] = useState(false);

  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoCaption, setPhotoCaption] = useState('');
  const [photoSaving, setPhotoSaving] = useState(false);
  const [photoError, setPhotoError] = useState('');

  const [slotDate, setSlotDate] = useState('');
  const [slotDuration, setSlotDuration] = useState('30');
  const [slotType, setSlotType] = useState<'chat' | 'voice' | 'video'>('video');
  const [slotPrice, setSlotPrice] = useState('0');
  const [slotSaving, setSlotSaving] = useState(false);
  const [slotError, setSlotError] = useState('');

  const load = () => {
    setLoading(true);
    setLoadError('');
    adminService.getRaghav()
      .then(d => { setData(d); if (d) setProfileForm(dataToForm(d.profile)); })
      .catch(err => setLoadError(err instanceof AdminApiError ? err.message : 'Could not load this page.'))
      .finally(() => setLoading(false));
  };
  useEffect(load, []);

  const toggleConsultationType = (type: string) => {
    setProfileForm(prev => prev && {
      ...prev,
      consultationTypes: prev.consultationTypes.includes(type)
        ? prev.consultationTypes.filter(t => t !== type)
        : [...prev.consultationTypes, type],
    });
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profileForm) return;
    setProfileSaving(true);
    setProfileError('');
    setProfileSaved(false);
    try {
      await adminService.updateRaghavProfile({
        title: profileForm.title,
        bio: profileForm.bio,
        avatar: profileForm.avatar,
        languages: splitList(profileForm.languages),
        categories: splitList(profileForm.categories),
        expertise: splitList(profileForm.expertise),
        consultationTypes: profileForm.consultationTypes,
        chatPrice: Number(profileForm.chatPrice) || 0,
        callPrice: Number(profileForm.callPrice) || 0,
        videoPrice: Number(profileForm.videoPrice) || 0,
        experienceYears: Number(profileForm.experienceYears) || 0,
      });
      logAdminAction('RAGHAV_PROFILE_UPDATE', data?.profile.name || 'Raghav');
      setProfileSaved(true);
      setTimeout(() => setProfileSaved(false), 2500);
    } catch (err) {
      setProfileError(err instanceof AdminApiError ? err.message : 'Could not save these changes.');
    } finally {
      setProfileSaving(false);
    }
  };

  const handleAddPhoto = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!photoFile) { setPhotoError('Choose an image file.'); return; }
    setPhotoSaving(true);
    setPhotoError('');
    try {
      const url = await fileToDataUrl(photoFile);
      const photo = await adminService.addRaghavPhoto(url, photoCaption.trim() || null);
      setData(prev => prev && { ...prev, photos: [photo, ...prev.photos] });
      logAdminAction('RAGHAV_PHOTO_ADD', data?.profile.name || 'Raghav');
      setPhotoFile(null);
      setPhotoCaption('');
    } catch (err) {
      setPhotoError(err instanceof AdminApiError ? err.message : 'Could not upload this photo.');
    } finally {
      setPhotoSaving(false);
    }
  };

  const handleDeletePhoto = async (photoId: string) => {
    if (!window.confirm('Delete this photo? This cannot be undone.')) return;
    await adminService.deleteRaghavPhoto(photoId);
    setData(prev => prev && { ...prev, photos: prev.photos.filter(p => p.id !== photoId) });
    logAdminAction('RAGHAV_PHOTO_DELETE', photoId);
  };

  const handleAddSlot = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!slotDate) { setSlotError('Pick a date and time.'); return; }
    setSlotSaving(true);
    setSlotError('');
    try {
      const slot = await adminService.addRaghavSlot({
        scheduledAt: new Date(slotDate).getTime(),
        durationMinutes: Number(slotDuration) || 30,
        type: slotType,
        price: Number(slotPrice) || 0,
      });
      setData(prev => prev && { ...prev, slots: [slot, ...prev.slots] });
      logAdminAction('RAGHAV_SLOT_ADD', data?.profile.name || 'Raghav');
      setSlotDate('');
    } catch (err) {
      setSlotError(err instanceof AdminApiError ? err.message : 'Could not add this meeting slot.');
    } finally {
      setSlotSaving(false);
    }
  };

  const handleDeleteSlot = async (slotId: string) => {
    if (!window.confirm('Delete this meeting slot? This cannot be undone.')) return;
    try {
      await adminService.deleteRaghavSlot(slotId);
      setData(prev => prev && { ...prev, slots: prev.slots.filter(s => s.id !== slotId) });
      logAdminAction('RAGHAV_SLOT_DELETE', slotId);
    } catch (err) {
      setSlotError(err instanceof AdminApiError ? err.message : 'Could not delete this slot — it may already be booked.');
    }
  };

  return (
    <div>
      <div className={styles.pageHeader}>
        <div className={styles.pageTitle}>{t('admin_sidebar_raghav')}</div>
        <div className={styles.pageSub}>
          Manage the Featured Astrologer's own profile, photo gallery, and scheduled meetings. Who this is gets
          picked separately in Admin's Featured Astrologer panel.
        </div>
      </div>

      {loading && <p style={{ fontSize: '0.85rem', color: 'var(--adm-muted)' }}>Loading…</p>}
      {loadError && <p style={{ color: 'var(--adm-danger)', fontSize: '0.85rem' }}>{loadError}</p>}

      {!loading && !data && !loadError && (
        <EmptyState title="No Featured Astrologer set yet" description="Ask an ADMIN to pick one in Featured Astrologer before managing their content here." />
      )}

      {data && profileForm && (
        <>
          <div className={styles.section}>
            <div className={styles.sectionTitle}>Personal — {data.profile.name}</div>
            <form onSubmit={handleSaveProfile}>
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>Title</label>
                <input className={styles.formInput} value={profileForm.title} onChange={e => setProfileForm({ ...profileForm, title: e.target.value })} />
              </div>
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>Bio</label>
                <textarea className={styles.formTextarea} value={profileForm.bio} onChange={e => setProfileForm({ ...profileForm, bio: e.target.value })} />
              </div>
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>Avatar (URL or upload elsewhere)</label>
                <input className={styles.formInput} value={profileForm.avatar} onChange={e => setProfileForm({ ...profileForm, avatar: e.target.value })} />
              </div>
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>Experience (years)</label>
                <input type="number" min={0} className={styles.formInput} value={profileForm.experienceYears} onChange={e => setProfileForm({ ...profileForm, experienceYears: e.target.value })} />
              </div>
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>Languages (comma-separated)</label>
                <input className={styles.formInput} value={profileForm.languages} onChange={e => setProfileForm({ ...profileForm, languages: e.target.value })} />
              </div>
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>Categories (comma-separated)</label>
                <input className={styles.formInput} value={profileForm.categories} onChange={e => setProfileForm({ ...profileForm, categories: e.target.value })} />
              </div>
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>Expertise (comma-separated)</label>
                <input className={styles.formInput} value={profileForm.expertise} onChange={e => setProfileForm({ ...profileForm, expertise: e.target.value })} />
              </div>
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>Consultation Types</label>
                <div style={{ display: 'flex', gap: 14 }}>
                  {CONSULTATION_TYPES.map(type => (
                    <label key={type} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.85rem' }}>
                      <input type="checkbox" checked={profileForm.consultationTypes.includes(type)} onChange={() => toggleConsultationType(type)} />
                      {type}
                    </label>
                  ))}
                </div>
              </div>
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>Chat Price (₹/min)</label>
                <input type="number" min={0} className={styles.formInput} value={profileForm.chatPrice} onChange={e => setProfileForm({ ...profileForm, chatPrice: e.target.value })} />
              </div>
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>Call Price (₹/min)</label>
                <input type="number" min={0} className={styles.formInput} value={profileForm.callPrice} onChange={e => setProfileForm({ ...profileForm, callPrice: e.target.value })} />
              </div>
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>Video Price (₹/min)</label>
                <input type="number" min={0} className={styles.formInput} value={profileForm.videoPrice} onChange={e => setProfileForm({ ...profileForm, videoPrice: e.target.value })} />
              </div>
              {profileSaved && <p style={{ color: 'var(--adm-success)', fontSize: '0.82rem', marginBottom: 10 }}>Saved.</p>}
              {profileError && <p style={{ color: 'var(--adm-danger)', fontSize: '0.82rem', marginBottom: 10 }}>{profileError}</p>}
              <AdminButton variant="gold" type="submit" disabled={profileSaving}>{profileSaving ? 'Saving...' : 'Save Profile'}</AdminButton>
            </form>
          </div>

          <div className={styles.section}>
            <div className={styles.sectionTitle}>Photos</div>
            <form onSubmit={handleAddPhoto} style={{ marginBottom: 16, display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'flex-end' }}>
              <div className={styles.formGroup} style={{ marginBottom: 0 }}>
                <label className={styles.formLabel}>Image</label>
                <input type="file" accept="image/*" onChange={e => setPhotoFile(e.target.files?.[0] || null)} />
              </div>
              <div className={styles.formGroup} style={{ marginBottom: 0 }}>
                <label className={styles.formLabel}>Caption (optional)</label>
                <input className={styles.formInput} value={photoCaption} onChange={e => setPhotoCaption(e.target.value)} />
              </div>
              <AdminButton variant="gold" type="submit" disabled={photoSaving}>{photoSaving ? 'Uploading...' : 'Add Photo'}</AdminButton>
            </form>
            {photoError && <p style={{ color: 'var(--adm-danger)', fontSize: '0.82rem', marginBottom: 10 }}>{photoError}</p>}
            {data.photos.length === 0 ? (
              <EmptyState title="No photos yet" description="Add a photo above to build the gallery." />
            ) : (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
                {data.photos.map(p => (
                  <div key={p.id} style={{ width: 140 }}>
                    <img src={p.url} alt={p.caption || ''} style={{ width: 140, height: 140, objectFit: 'cover', borderRadius: 8 }} />
                    {p.caption && <p style={{ fontSize: '0.72rem', color: 'var(--adm-muted)', margin: '4px 0' }}>{p.caption}</p>}
                    <AdminButton variant="danger" onClick={() => handleDeletePhoto(p.id)}>Delete</AdminButton>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className={styles.section}>
            <div className={styles.sectionTitle}>Meetings (1:1 Slots)</div>
            <form onSubmit={handleAddSlot} style={{ marginBottom: 16, display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'flex-end' }}>
              <div className={styles.formGroup} style={{ marginBottom: 0 }}>
                <label className={styles.formLabel}>Date &amp; Time</label>
                <input type="datetime-local" className={styles.formInput} value={slotDate} onChange={e => setSlotDate(e.target.value)} />
              </div>
              <div className={styles.formGroup} style={{ marginBottom: 0 }}>
                <label className={styles.formLabel}>Duration (min)</label>
                <input type="number" min={5} max={180} className={styles.formInput} style={{ width: 90 }} value={slotDuration} onChange={e => setSlotDuration(e.target.value)} />
              </div>
              <div className={styles.formGroup} style={{ marginBottom: 0 }}>
                <label className={styles.formLabel}>Type</label>
                <select className={styles.formInput} value={slotType} onChange={e => setSlotType(e.target.value as typeof slotType)}>
                  {CONSULTATION_TYPES.map(type => <option key={type} value={type}>{type}</option>)}
                </select>
              </div>
              <div className={styles.formGroup} style={{ marginBottom: 0 }}>
                <label className={styles.formLabel}>Price (₹)</label>
                <input type="number" min={0} className={styles.formInput} style={{ width: 100 }} value={slotPrice} onChange={e => setSlotPrice(e.target.value)} />
              </div>
              <AdminButton variant="gold" type="submit" disabled={slotSaving}>{slotSaving ? 'Adding...' : 'Add Meeting'}</AdminButton>
            </form>
            {slotError && <p style={{ color: 'var(--adm-danger)', fontSize: '0.82rem', marginBottom: 10 }}>{slotError}</p>}
            {data.slots.length === 0 ? (
              <EmptyState title="No meetings scheduled" description="Add a slot above for users to book." />
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {data.slots.map(s => (
                  <div key={s.id} className={styles.drawerField}>
                    <span className={styles.drawerFieldLabel}>
                      {formatDateTime(s.scheduledAt)} · {s.durationMinutes}min · {s.type} · ₹{s.price}
                      {s.bookedByUserId && <span style={{ marginLeft: 8, color: 'var(--adm-success)' }}>Booked</span>}
                    </span>
                    <AdminButton variant="danger" onClick={() => handleDeleteSlot(s.id)}>Delete</AdminButton>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
