import { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { User, Code2, Save, AlertCircle, CheckCircle, Loader2, Globe, Star, Github, Twitter, Linkedin } from 'lucide-react';
import { AuthContext } from '../../context/AuthContext.jsx';

const LIMITS = [
  { field: 'name', max: 50, msg: 'Name must be 50 characters or less' },
  { field: 'bio', max: 500, msg: 'Bio must be 500 characters or less' },
  { field: 'location', max: 100, msg: 'Location must be 100 characters or less' },
  { field: 'github', max: 100, msg: 'GitHub handle too long' },
  { field: 'twitter', max: 100, msg: 'Twitter handle too long' },
  { field: 'linkedin', max: 100, msg: 'LinkedIn handle too long' },
];

const isValidUrl = (v) => {
  const t = v.trim();
  if (!t) return true;
  if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(t) && !/^https?:\/\//i.test(t)) return false;
  const c = /^https?:\/\//i.test(t) ? t : `https://${t}`;
  try {
    const p = new URL(c);
    return (p.protocol === 'http:' || p.protocol === 'https:') && p.hostname.includes('.');
  } catch {
    return false;
  }
};

function Profile() {
  const { isAuthenticated } = useContext(AuthContext);
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [form, setForm] = useState({ name: '', favoriteLanguage: '', bio: '', email: '', location: '', website: '', github: '', twitter: '', linkedin: '' });
  const [errors, setErrors] = useState({});
  const [success, setSuccess] = useState('');
  const [tab, setTab] = useState('profile');

  useEffect(() => {
    if (!isAuthenticated) { navigate('/login'); return; }
    const fetchProfile = async () => {
      setIsLoading(true);
      try {
        const res = await axios.get('/api/user/dashboard');
        const { name, favoriteLanguage, bio, location, website, github, twitter, linkedin } = res.data.user.profile || {};
        setForm({ name: name || '', favoriteLanguage: favoriteLanguage || '', bio: bio || '', email: res.data.user.email || '', location: location || '', website: website || '', github: github || '', twitter: twitter || '', linkedin: linkedin || '' });
      } catch (e) {
        setErrors({ general: e.response?.data?.message || 'Failed to load' });
      } finally {
        setIsLoading(false);
      }
    };
    void fetchProfile();
  }, [isAuthenticated, navigate]);

  const validate = () => {
    const e = {};
    for (const { field, max, msg } of LIMITS) {
      if (form[field].length > max) {
        e[field] = msg;
      }
    }
    if (!isValidUrl(form.website)) {
      e.website = 'Invalid URL (http/https only)';
    }
    return e;
  };
  const save = async () => { const ve = validate(); if (Object.keys(ve).length) { setErrors(ve); return; } setIsSaving(true); setErrors({}); setSuccess(''); try { await axios.put('/api/user/profile', { profile: form }); setSuccess('Profile saved!'); setTimeout(() => setSuccess(''), 3000); } catch (e) { setErrors({ general: e.response?.data?.message || 'Save failed' }); } finally { setIsSaving(false); } };
  const change = (f, v) => { setForm({ ...form, [f]: v }); setErrors({ ...errors, [f]: '' }); };

  const langs = ['JavaScript', 'Python', 'Java', 'TypeScript', 'Go', 'Rust', 'C++', 'C#', 'PHP', 'Ruby', 'Swift', 'Kotlin', 'Dart', 'Scala'];

  if (isLoading) return <div className="min-h-[calc(100vh-3.5rem)] flex items-center justify-center"><div className="text-center"><Loader2 size={40} className="animate-spin mb-3 text-[#FF5F1F] mx-auto" /><p className="text-body-sm text-neutral-500 dark:text-neutral-400">Loading profile...</p></div></div>;

  return (
    <div className="min-h-[calc(100vh-3.5rem)] py-8">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-6">
          <div className="p-1 rounded-xl border border-neutral-200 dark:border-border-primary bg-white/50 dark:bg-neutral-900/50 backdrop-blur">
            <div className="flex space-x-1">
              {[{ id: 'profile', label: 'Profile', icon: User }, { id: 'social', label: 'Social', icon: Globe }, { id: 'prefs', label: 'Preferences', icon: Star }].map(t => (
                <button key={t.id} onClick={() => setTab(t.id)} className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg font-medium text-sm transition-colors ${tab === t.id ? 'bg-[#FF5F1F] text-white shadow-[0_0_16px_rgba(255,95,31,0.3)]' : 'text-neutral-600 hover:text-[#FF5F1F] dark:text-neutral-400 dark:hover:text-[#FF854D]'}`}><t.icon size={16} /><span>{t.label}</span></button>
              ))}
            </div>
          </div>
        </div>

        {errors.general && <div className="mb-5 p-3 rounded-lg flex items-center gap-2 animate-fade-in bg-red-50 border border-red-200 text-red-700 dark:bg-red-900/20 dark:border-red-700 dark:text-red-400"><AlertCircle size={16} /><span className="font-medium text-sm">{errors.general}</span></div>}
        {success && <div className="mb-5 p-3 rounded-lg flex items-center gap-2 animate-fade-in bg-green-50 border border-green-200 text-green-700 dark:bg-green-900/20 dark:border-green-700 dark:text-green-400"><CheckCircle size={16} /><span className="font-medium text-sm">{success}</span></div>}

        <div className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-3 items-start">
            <div className="card p-6">
              <div className="text-center">
                <div className="w-24 h-24 mx-auto mb-4 rounded-full bg-gradient-to-r from-[#FF5F1F] to-[#FF854D] flex items-center justify-center"><User size={44} className="text-white" /></div>
                <h3 className="text-h3 mb-1">{form.name || 'Your Name'}</h3>
                <p className="text-body text-neutral-600 dark:text-neutral-400">{form.email}</p>
                <div className="mt-3 flex items-center justify-center gap-2"><Code2 size={14} className="text-[#FF5F1F]" /><span className="text-body-sm font-medium text-[#FF5F1F] dark:text-[#FF854D]">{form.favoriteLanguage || 'Select language'}</span></div>
              </div>
            </div>

            <div className="lg:col-span-2 space-y-6">
              {tab === 'profile' && (
                <div className="card p-6 space-y-6">
                  <h2 className="text-h3 mb-4">Basic Information</h2>
                  <div className="grid gap-4 md:grid-cols-2">
                    <div><label htmlFor="profile-name" className="label">Full Name</label><input id="profile-name" value={form.name} onChange={e => change('name', e.target.value)} placeholder="Your name" className="input" />{errors.name && <p className="text-red-500 text-caption mt-1">{errors.name}</p>}</div>
                    <div><label htmlFor="profile-email" className="label">Email</label><input id="profile-email" value={form.email} disabled className="input bg-neutral-100 dark:bg-neutral-800 cursor-not-allowed" /></div>
                    <div><label htmlFor="profile-language" className="label">Favorite Language</label><select id="profile-language" value={form.favoriteLanguage} onChange={e => change('favoriteLanguage', e.target.value)} className="input"><option value="">Select</option>{langs.map(l => <option key={l} value={l}>{l}</option>)}</select></div>
                    <div><label htmlFor="profile-location" className="label">Location</label><input id="profile-location" value={form.location} onChange={e => change('location', e.target.value)} placeholder="City, Country" className="input" />{errors.location && <p className="text-red-500 text-caption mt-1">{errors.location}</p>}</div>
                  </div>
                  <div><label htmlFor="profile-bio" className="label">Bio</label><textarea id="profile-bio" value={form.bio} onChange={e => change('bio', e.target.value)} placeholder="Tell us about yourself..." rows={4} className="input resize-none" /><p className="text-caption text-right text-neutral-500 dark:text-neutral-400 mt-1">{form.bio.length}/500</p>{errors.bio && <p className="text-red-500 text-caption mt-1">{errors.bio}</p>}</div>
                </div>
              )}

              {tab === 'social' && (
                <div className="card p-6 space-y-5">
                  <h2 className="text-h3 mb-4">Social Links</h2>
                  <div className="space-y-4">
                    {[{ icon: Globe, label: 'Website', field: 'website', ph: 'https://yoursite.com' }, { icon: Github, label: 'GitHub', field: 'github', ph: 'username' }, { icon: Twitter, label: 'Twitter', field: 'twitter', ph: '@handle' }, { icon: Linkedin, label: 'LinkedIn', field: 'linkedin', ph: 'profile' }].map(s => (
                      <div key={s.label} className="flex items-center gap-4">
                        <div className="p-3 rounded-lg bg-neutral-100 dark:bg-neutral-800"><s.icon size={18} className="text-neutral-500 dark:text-neutral-400" /></div>
                        <div className="flex-1"><label htmlFor={`social-${s.field}`} className="label">{s.label}</label><input id={`social-${s.field}`} value={form[s.field]} onChange={e => change(s.field, e.target.value)} placeholder={s.ph} className="input" />{errors[s.field] && <p className="text-red-500 text-caption mt-1">{errors[s.field]}</p>}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {tab === 'prefs' && (
                <div className="card p-6">
                  <h2 className="text-h3 mb-4">Preferences</h2>
                  <div className="p-4 rounded-xl bg-[#FF5F1F]/8 dark:bg-[#FF5F1F]/10">
                    <p className="text-body-sm font-medium mb-1">Preferences panel coming soon</p>
                    <p className="text-caption text-neutral-600 dark:text-neutral-400">Notification settings, visibility controls, and theme options will be available here.</p>
                  </div>
                </div>
              )}

              <div className="flex justify-end"><button onClick={save} disabled={isSaving} className="btn btn-primary" aria-label="Save">{isSaving ? <> <Loader2 size={16} className="animate-spin mr-2" /> Saving... </> : <> <Save size={16} className="mr-2" /> Save Changes </>}</button></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Profile;