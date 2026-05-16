import { useState, useEffect } from "react";
import { adminRequest, Spinner, Field, TextArea } from "./shared";

interface CmsSettings {
  hero_title_en: string; hero_title_fr: string; hero_title_ar: string;
  hero_subtitle_en: string; hero_subtitle_fr: string; hero_subtitle_ar: string;
  hero_image_url: string;
  announcement_active: boolean; announcement_text_en: string; announcement_text_fr: string; announcement_text_ar: string; announcement_color: string;
  sahara_cta_title: string; sahara_cta_subtitle: string; sahara_cta_image: string;
  contact_email: string; contact_phone: string; footer_about_en: string;
  social_facebook: string; social_instagram: string; social_twitter: string;
  [key: string]: any;
}

const DEFAULT: CmsSettings = {
  hero_title_en: "", hero_title_fr: "", hero_title_ar: "",
  hero_subtitle_en: "", hero_subtitle_fr: "", hero_subtitle_ar: "",
  hero_image_url: "",
  announcement_active: false, announcement_text_en: "", announcement_text_fr: "", announcement_text_ar: "", announcement_color: "amber",
  sahara_cta_title: "", sahara_cta_subtitle: "", sahara_cta_image: "",
  contact_email: "", contact_phone: "", footer_about_en: "",
  social_facebook: "", social_instagram: "", social_twitter: "",
};

type Tab = "hero" | "announcement" | "sahara" | "contact" | "social";

const TABS: { id: Tab; label: string; icon: string }[] = [
  { id: "hero",         label: "Hero Banner",  icon: "🖼️" },
  { id: "announcement", label: "Announcement", icon: "📢" },
  { id: "sahara",       label: "Sahara CTA",   icon: "🏜️" },
  { id: "contact",      label: "Contact",      icon: "📞" },
  { id: "social",       label: "Social Links", icon: "🔗" },
];

export default function CmsSection() {
  const [settings, setSettings] = useState<CmsSettings>(DEFAULT);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [tab, setTab] = useState<Tab>("hero");

  useEffect(() => {
    adminRequest<CmsSettings>("/cms/settings")
      .then(data => setSettings({ ...DEFAULT, ...data }))
      .finally(() => setLoading(false));
  }, []);

  const set = (key: string) => (v: string) => setSettings(p => ({ ...p, [key]: v }));
  const setBool = (key: string) => (v: string) => setSettings(p => ({ ...p, [key]: v === "true" }));

  const save = async () => {
    setSaving(true);
    try {
      await adminRequest("/cms/settings", { method: "PUT", body: JSON.stringify(settings) });
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (e: any) { alert("Save failed: " + e.message); }
    finally { setSaving(false); }
  };

  if (loading) return <div className="py-20 flex justify-center"><Spinner size={10} /></div>;

  return (
    <div className="space-y-4">
      <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-2xl p-4 text-sm text-blue-700 dark:text-blue-400">
        💡 Changes saved here control the public homepage. Save and refresh the site to see updates.
      </div>

      {/* Tab nav */}
      <div className="flex gap-1.5 flex-wrap bg-white dark:bg-gray-800 p-1.5 rounded-2xl border border-gray-100 dark:border-gray-700 w-fit">
        {TABS.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all ${tab === t.id ? "bg-amber-500 text-white shadow-md" : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"}`}>
            <span>{t.icon}</span>{t.label}
          </button>
        ))}
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-6">
        {tab === "hero" && (
          <div className="space-y-4">
            <h3 className="font-bold text-gray-900 dark:text-white">Hero Section</h3>
            <div className="space-y-3">
              <div className="grid grid-cols-3 gap-3">
                <Field label="Title (English)" name="hero_title_en" value={settings.hero_title_en} onChange={set("hero_title_en")} placeholder="Discover Algeria" />
                <Field label="Title (French)" name="hero_title_fr" value={settings.hero_title_fr} onChange={set("hero_title_fr")} placeholder="Découvrez l'Algérie" />
                <Field label="Title (Arabic)" name="hero_title_ar" value={settings.hero_title_ar} onChange={set("hero_title_ar")} placeholder="اكتشف الجزائر" />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <Field label="Subtitle (English)" name="hero_subtitle_en" value={settings.hero_subtitle_en} onChange={set("hero_subtitle_en")} />
                <Field label="Subtitle (French)" name="hero_subtitle_fr" value={settings.hero_subtitle_fr} onChange={set("hero_subtitle_fr")} />
                <Field label="Subtitle (Arabic)" name="hero_subtitle_ar" value={settings.hero_subtitle_ar} onChange={set("hero_subtitle_ar")} />
              </div>
              <Field label="Background Image URL" name="hero_image_url" value={settings.hero_image_url} onChange={set("hero_image_url")} placeholder="https://…" hint="Use a Supabase Storage URL for best performance" />
              {settings.hero_image_url && (
                <div className="rounded-xl overflow-hidden border border-gray-200 dark:border-gray-600">
                  <img src={settings.hero_image_url} alt="Hero preview" className="w-full h-40 object-cover" onError={e => (e.currentTarget.style.display = "none")} />
                  <div className="p-2 bg-gray-50 dark:bg-gray-700 text-center">
                    <span className="text-xs text-green-600 font-semibold">✓ Preview loaded</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {tab === "announcement" && (
          <div className="space-y-4">
            <h3 className="font-bold text-gray-900 dark:text-white">Announcement Banner</h3>
            <div className="flex items-center gap-4">
              <label className="flex items-center gap-2 cursor-pointer">
                <div onClick={() => setSettings(p => ({ ...p, announcement_active: !p.announcement_active }))}
                  className={`w-12 h-6 rounded-full transition-all cursor-pointer relative ${settings.announcement_active ? "bg-amber-500" : "bg-gray-300 dark:bg-gray-600"}`}>
                  <span className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform ${settings.announcement_active ? "translate-x-6" : "translate-x-0.5"}`} />
                </div>
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Show announcement banner</span>
              </label>
              {settings.announcement_active && (
                <select value={settings.announcement_color} onChange={e => setSettings(p => ({ ...p, announcement_color: e.target.value }))}
                  className="text-sm px-3 py-1.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-400">
                  <option value="amber">🟡 Amber</option>
                  <option value="blue">🔵 Blue</option>
                  <option value="green">🟢 Green</option>
                  <option value="red">🔴 Red</option>
                </select>
              )}
            </div>
            {settings.announcement_active && (
              <div className={`rounded-xl p-3 text-sm font-semibold text-center ${
                settings.announcement_color === "blue" ? "bg-blue-100 text-blue-800" :
                settings.announcement_color === "green" ? "bg-green-100 text-green-800" :
                settings.announcement_color === "red" ? "bg-red-100 text-red-800" :
                "bg-amber-100 text-amber-800"
              }`}>
                {settings.announcement_text_en || "Preview of your announcement"}
              </div>
            )}
            <div className="grid grid-cols-3 gap-3">
              <TextArea label="Text (English)" name="announcement_text_en" value={settings.announcement_text_en} onChange={set("announcement_text_en")} rows={3} />
              <TextArea label="Text (French)" name="announcement_text_fr" value={settings.announcement_text_fr} onChange={set("announcement_text_fr")} rows={3} />
              <TextArea label="Text (Arabic)" name="announcement_text_ar" value={settings.announcement_text_ar} onChange={set("announcement_text_ar")} rows={3} />
            </div>
          </div>
        )}

        {tab === "sahara" && (
          <div className="space-y-4">
            <h3 className="font-bold text-gray-900 dark:text-white">Sahara Call-to-Action Section</h3>
            <Field label="Title" name="sahara_cta_title" value={settings.sahara_cta_title} onChange={set("sahara_cta_title")} placeholder="Explore the Sahara" />
            <Field label="Subtitle" name="sahara_cta_subtitle" value={settings.sahara_cta_subtitle} onChange={set("sahara_cta_subtitle")} placeholder="The world's largest hot desert awaits" />
            <Field label="Background Image URL" name="sahara_cta_image" value={settings.sahara_cta_image} onChange={set("sahara_cta_image")} placeholder="https://…" />
            {settings.sahara_cta_image && (
              <img src={settings.sahara_cta_image} alt="" className="w-full h-32 object-cover rounded-xl border border-gray-200 dark:border-gray-600" onError={e => (e.currentTarget.style.display = "none")} />
            )}
          </div>
        )}

        {tab === "contact" && (
          <div className="space-y-4">
            <h3 className="font-bold text-gray-900 dark:text-white">Contact Information</h3>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Contact Email" name="contact_email" value={settings.contact_email} onChange={set("contact_email")} type="email" placeholder="contact@dztour.dz" />
              <Field label="Contact Phone" name="contact_phone" value={settings.contact_phone} onChange={set("contact_phone")} placeholder="+213 …" />
            </div>
            <TextArea label="Footer About Text (English)" name="footer_about_en" value={settings.footer_about_en} onChange={set("footer_about_en")} rows={3} placeholder="Algeria's complete tourism platform…" />
          </div>
        )}

        {tab === "social" && (
          <div className="space-y-4">
            <h3 className="font-bold text-gray-900 dark:text-white">Social Media Links</h3>
            <Field label="Facebook URL" name="social_facebook" value={settings.social_facebook} onChange={set("social_facebook")} placeholder="https://facebook.com/dztour" />
            <Field label="Instagram URL" name="social_instagram" value={settings.social_instagram} onChange={set("social_instagram")} placeholder="https://instagram.com/dztour" />
            <Field label="Twitter / X URL" name="social_twitter" value={settings.social_twitter} onChange={set("social_twitter")} placeholder="https://twitter.com/dztour" />
          </div>
        )}
      </div>

      {/* Save button */}
      <div className="flex items-center justify-end gap-3">
        {saved && <span className="text-sm text-green-600 font-semibold">✓ Settings saved!</span>}
        <button onClick={save} disabled={saving}
          className="px-8 py-3 bg-amber-500 hover:bg-amber-600 text-white font-bold rounded-2xl transition-all disabled:opacity-50 flex items-center gap-2 shadow-lg">
          {saving && <Spinner size={4} />}
          {saving ? "Saving…" : "Save Settings"}
        </button>
      </div>
    </div>
  );
}
