"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  Bell,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Shield,
  Sliders,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { changePassword, updateProfile } from "@/services/authApis";
import SkeletonBox from "@/Components/Skeleton/SkeletonBox";
import { getSafeExternalUrl } from "@/utils/safeUrl";

const tabs = [
  { id: "profile", label: "Profile Settings", icon: Sliders },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "security", label: "Security", icon: Shield },
];

export default function Settings() {
  const { user, fetchUser, loading } = useAuth();
  const [activeTab, setActiveTab] = useState("profile");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(null);
  const [profile, setProfile] = useState({ username: "", portfolioUrl: "" });
  const [preferences, setPreferences] = useState({
    reviewAlerts: true,
    weeklyDigest: true,
  });
  const [passwords, setPasswords] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  useEffect(() => {
    if (!user) return;
    const id = setTimeout(() => {
      setProfile({
        username: user.username || "",
        portfolioUrl: user.portfolioUrl || "",
      });
      setPreferences({
        reviewAlerts: user.notificationPreferences?.reviewAlerts ?? true,
        weeklyDigest: user.notificationPreferences?.weeklyDigest ?? true,
      });
    }, 0);
    return () => clearTimeout(id);
  }, [user]);

  const messageTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (messageTimerRef.current) clearTimeout(messageTimerRef.current);
    };
  }, []);

  const hasUnsavedChanges = Boolean(
    (user &&
      (profile.username !== (user.username || "") ||
        profile.portfolioUrl !== (user.portfolioUrl || "") ||
        preferences.reviewAlerts !== (user.notificationPreferences?.reviewAlerts ?? true) ||
        preferences.weeklyDigest !== (user.notificationPreferences?.weeklyDigest ?? true))) ||
      passwords.currentPassword ||
      passwords.newPassword ||
      passwords.confirmPassword
  );

  useEffect(() => {
    if (!hasUnsavedChanges) return;
    const handleBeforeUnload = (e) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [hasUnsavedChanges]);

  const showMessage = (type, text) => {
    if (messageTimerRef.current) clearTimeout(messageTimerRef.current);
    setMessage({ type, text });
    messageTimerRef.current = setTimeout(() => setMessage(null), 3500);
  };

  const saveProfile = async () => {
    const trimmedPortfolio = profile.portfolioUrl.trim();
    if (trimmedPortfolio && !getSafeExternalUrl(trimmedPortfolio)) {
      return showMessage("error", "Please enter a valid http(s) Portfolio URL.");
    }
    setSaving(true);
    const res = await updateProfile({
      username: profile.username.trim(),
      portfolioUrl: trimmedPortfolio,
    });
    if (res?.success) {
      await fetchUser();
      showMessage("success", "Profile settings saved.");
    } else {
      showMessage("error", res?.message || "Could not save profile settings.");
    }
    setSaving(false);
  };

  const savePreferences = async () => {
    setSaving(true);
    const res = await updateProfile({ notificationPreferences: preferences });
    if (res?.success) {
      await fetchUser();
      showMessage("success", "Notification preferences saved.");
    } else {
      showMessage(
        "error",
        res?.message || "Could not save notification preferences."
      );
    }
    setSaving(false);
  };

  const savePassword = async () => {
    if (passwords.newPassword.length < 8) {
      return showMessage("error", "New password must be at least 8 characters.");
    }
    if (passwords.newPassword !== passwords.confirmPassword) {
      return showMessage("error", "New passwords do not match.");
    }
    setSaving(true);
    const res = await changePassword({
      currentPassword: passwords.currentPassword,
      newPassword: passwords.newPassword,
    });
    if (res?.success) {
      setPasswords({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
      showMessage("success", "Password updated successfully.");
    } else {
      showMessage("error", res?.message || "Could not update password.");
    }
    setSaving(false);
  };

  if (loading || !user) {
    return (
      <div className="min-h-screen bg-page p-4 sm:p-6 max-w-5xl mx-auto space-y-5">
        <div className="bg-surface border border-line rounded-2xl p-5 space-y-2">
          <SkeletonBox className="h-6 w-32" />
          <SkeletonBox className="h-3.5 w-72 max-w-full" />
        </div>
        <div className="bg-surface border border-line rounded-2xl grid grid-cols-1 md:grid-cols-12 overflow-hidden">
          <div className="md:col-span-4 border-b md:border-b-0 md:border-r border-line p-4 space-y-2">
            {[...Array(3)].map((_, i) => (
              <SkeletonBox key={i} className="h-10 w-full" rounded="rounded-xl" />
            ))}
          </div>
          <div className="md:col-span-8 p-6 space-y-4">
            <SkeletonBox className="h-5 w-36" />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <SkeletonBox className="h-11 w-full" rounded="rounded-xl" />
              <SkeletonBox className="h-11 w-full" rounded="rounded-xl" />
            </div>
            <SkeletonBox className="h-10 w-28 ml-auto" rounded="rounded-xl" />
          </div>
        </div>
      </div>
    );
  }

  const renderContent = () => (
    <>
      {activeTab === "profile" && (
        <div
          id="settings-panel-profile"
          role="tabpanel"
          aria-labelledby="settings-tab-profile"
          className="space-y-4"
        >
          <div className="pb-3 border-b border-line">
            <h2 className="text-base font-semibold text-ink">Public Profile</h2>
            <p className="text-xs text-muted mt-0.5">
              Update your developer handle and public portfolio link.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block text-xs font-medium text-muted">
              Developer Handle
              <input
                value={profile.username}
                onChange={(e) =>
                  setProfile((value) => ({ ...value, username: e.target.value }))
                }
                className="mt-1.5 w-full h-10 bg-page border border-line px-3.5 rounded-xl text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent/40 focus:border-accent"
              />
            </label>
            <label className="block text-xs font-medium text-muted">
              Portfolio URL
              <input
                value={profile.portfolioUrl}
                onChange={(e) =>
                  setProfile((value) => ({
                    ...value,
                    portfolioUrl: e.target.value,
                  }))
                }
                placeholder="https://yourportfolio.dev"
                className="mt-1.5 w-full h-10 bg-page border border-line px-3.5 rounded-xl text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent/40 focus:border-accent"
              />
            </label>
          </div>
          <SaveButton saving={saving} onClick={saveProfile} label="Save Profile" />
        </div>
      )}

      {activeTab === "notifications" && (
        <div
          id="settings-panel-notifications"
          role="tabpanel"
          aria-labelledby="settings-tab-notifications settings-tab-desktop-notifications"
          className="space-y-4"
        >
          <div className="pb-3 border-b border-line">
            <h2 className="text-base font-semibold text-ink">
              Notification Preferences
            </h2>
            <p className="text-xs text-muted mt-0.5">
              Choose which activity updates you want to receive.
            </p>
          </div>
          <div className="space-y-3">
            <PreferenceToggle
              title="Review alerts"
              description="Show notifications when someone reviews one of your projects."
              checked={preferences.reviewAlerts}
              onChange={(checked) =>
                setPreferences((value) => ({ ...value, reviewAlerts: checked }))
              }
            />
            <PreferenceToggle
              title="Weekly digest"
              description="Receive a weekly summary of relevant community activity."
              checked={preferences.weeklyDigest}
              onChange={(checked) =>
                setPreferences((value) => ({ ...value, weeklyDigest: checked }))
              }
            />
          </div>
          <SaveButton
            saving={saving}
            onClick={savePreferences}
            label="Save Preferences"
          />
        </div>
      )}

      {activeTab === "security" && (
        <div
          id="settings-panel-security"
          role="tabpanel"
          aria-labelledby="settings-tab-security settings-tab-desktop-security"
          className="space-y-4"
        >
          <div className="pb-3 border-b border-line">
            <h2 className="text-base font-semibold text-ink">
              Account Security
            </h2>
            <p className="text-xs text-muted mt-0.5">
              Manage your account password and sign-in security.
            </p>
          </div>
          {user?.authProvider === "google" ? (
            <div className="bg-page border border-line rounded-xl p-4">
              <p className="font-semibold text-xs text-ink">Managed by Google</p>
              <p className="text-xs text-muted mt-1 leading-relaxed">
                This account uses Google sign-in. Manage its password from your
                Google account settings.
              </p>
            </div>
          ) : (
            <>
              <div className="space-y-3.5 max-w-md">
                <PasswordField
                  label="Current password"
                  value={passwords.currentPassword}
                  onChange={(value) =>
                    setPasswords((item) => ({ ...item, currentPassword: value }))
                  }
                />
                <PasswordField
                  label="New password"
                  value={passwords.newPassword}
                  onChange={(value) =>
                    setPasswords((item) => ({ ...item, newPassword: value }))
                  }
                />
                <PasswordField
                  label="Confirm new password"
                  value={passwords.confirmPassword}
                  onChange={(value) =>
                    setPasswords((item) => ({ ...item, confirmPassword: value }))
                  }
                />
              </div>
              <SaveButton
                saving={saving}
                onClick={savePassword}
                label="Update Password"
              />
            </>
          )}
        </div>
      )}

      {message && (
        <p
          className={`text-xs font-medium flex items-center gap-2 ${
            message.type === "success" ? "text-ok" : "text-danger"
          }`}
        >
          {message.type === "success" ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0" />
          )}
          <span>{message.text}</span>
        </p>
      )}
    </>
  );

  return (
    <div className="min-h-screen bg-page text-ink font-sans antialiased">
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25, ease: "easeOut" }}
        className="p-4 sm:p-6 max-w-5xl w-full mx-auto space-y-5"
      >
        <header className="bg-surface border border-line rounded-2xl p-5">
          <h1 className="text-xl font-semibold text-ink tracking-tight">
            Settings
          </h1>
          <p className="text-xs text-muted mt-0.5">
            Manage your public profile, notification preferences, and account security.
          </p>
        </header>

        <div className="bg-surface border border-line rounded-2xl overflow-hidden grid grid-cols-1 md:grid-cols-12">
          {/* Mobile horizontal tabs */}
          <nav
            className="md:hidden flex flex-wrap border-b border-line bg-page/50"
            role="tablist"
            aria-label="Settings sections"
          >
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={activeTab === tab.id}
                  aria-controls={`settings-panel-${tab.id}`}
                  id={`settings-tab-${tab.id}`}
                  tabIndex={activeTab === tab.id ? 0 : -1}
                  onClick={() => {
                    setActiveTab(tab.id);
                    setMessage(null);
                  }}
                  onKeyDown={(e) => {
                    const currentIndex = tabs.findIndex((t) => t.id === tab.id);
                    let newIndex = currentIndex;
                    if (e.key === "ArrowRight")
                      newIndex = (currentIndex + 1) % tabs.length;
                    if (e.key === "ArrowLeft")
                      newIndex = (currentIndex - 1 + tabs.length) % tabs.length;
                    if (newIndex !== currentIndex) {
                      e.preventDefault();
                      document
                        .getElementById(`settings-tab-${tabs[newIndex].id}`)
                        ?.focus();
                      setActiveTab(tabs[newIndex].id);
                      setMessage(null);
                    }
                  }}
                  className={`shrink-0 flex items-center justify-center gap-1.5 px-3 py-3 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    activeTab === tab.id
                      ? "bg-surface text-accent border-b-2 border-accent"
                      : "text-muted hover:text-ink"
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" strokeWidth={1.75} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Desktop sidebar */}
          <nav
            className="hidden md:block md:col-span-4 border-r border-line p-4 space-y-1 bg-page/40"
            role="tablist"
            aria-label="Settings sections"
            aria-orientation="vertical"
          >
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-controls={`settings-panel-${tab.id}`}
                  id={`settings-tab-desktop-${tab.id}`}
                  tabIndex={isActive ? 0 : -1}
                  onClick={() => {
                    setActiveTab(tab.id);
                    setMessage(null);
                  }}
                  onKeyDown={(e) => {
                    const currentIndex = tabs.findIndex((t) => t.id === tab.id);
                    let newIndex = currentIndex;
                    if (e.key === "ArrowDown")
                      newIndex = (currentIndex + 1) % tabs.length;
                    if (e.key === "ArrowUp")
                      newIndex = (currentIndex - 1 + tabs.length) % tabs.length;
                    if (newIndex !== currentIndex) {
                      e.preventDefault();
                      document
                        .getElementById(
                          `settings-tab-desktop-${tabs[newIndex].id}`
                        )
                        ?.focus();
                      setActiveTab(tabs[newIndex].id);
                      setMessage(null);
                    }
                  }}
                  className={`w-full text-left text-xs font-medium px-3 py-2.5 rounded-xl flex items-center gap-2.5 transition-colors cursor-pointer ${
                    isActive
                      ? "bg-accent text-accent-ink"
                      : "text-muted hover:text-ink hover:bg-surface-2"
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" strokeWidth={1.75} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Single responsive content panel */}
          <div className="p-5 md:p-6 md:col-span-8 space-y-5">{renderContent()}</div>
        </div>
      </motion.div>
    </div>
  );
}

function SaveButton({ saving, onClick, label }) {
  return (
    <div className="pt-4 border-t border-line flex justify-end">
      <button
        type="button"
        disabled={saving}
        onClick={onClick}
        className="bg-accent text-accent-ink px-4 py-2 rounded-xl text-xs font-medium disabled:opacity-60 inline-flex items-center gap-2 hover:opacity-90 transition-opacity cursor-pointer"
      >
        {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
        <span>{label}</span>
      </button>
    </div>
  );
}

function PreferenceToggle({ title, description, checked, onChange }) {
  return (
    <label className="flex justify-between items-start gap-4 bg-page border border-line rounded-xl p-4 cursor-pointer hover:border-accent/35 transition-colors">
      <span>
        <span className="block font-medium text-xs text-ink">{title}</span>
        <span className="block text-xs text-muted mt-0.5 leading-relaxed">
          {description}
        </span>
      </span>
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="w-4 h-4 mt-0.5 accent-accent cursor-pointer"
      />
    </label>
  );
}

function PasswordField({ label, value, onChange }) {
  return (
    <label className="block text-xs font-medium text-muted">
      {label}
      <input
        type="password"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        autoComplete="new-password"
        className="mt-1.5 w-full h-10 bg-page border border-line px-3.5 rounded-xl text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent/40 focus:border-accent"
      />
    </label>
  );
}
