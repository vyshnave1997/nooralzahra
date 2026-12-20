'use client';

import { useRef, useState } from 'react';
import { TUNES, playSound, type SoundPrefs } from './sound';
import { InstallAction } from './install';

/** On/off, volume and tune for new messages. Also used in the bell menu at the top (`compact`). */
export function SoundControls({ value, onChange, compact }: { value: SoundPrefs; onChange: (p: SoundPrefs) => void; compact?: boolean }) {
  return (
    <div className={`ca-soundset${compact ? ' is-compact' : ''}`}>
      <label className="ca-switch">
        <input type="checkbox" checked={value.on} onChange={(e) => onChange({ ...value, on: e.target.checked })} />
        <span className="ca-switch-ui" aria-hidden="true" />
        <span>Play a sound for new messages</span>
      </label>
      <label className="ca-volume">
        <span>Volume <strong>{value.volume}%</strong></span>
        <input
          type="range" min={0} max={100} step={5} value={value.volume} disabled={!value.on}
          onChange={(e) => onChange({ ...value, volume: Number(e.target.value) })}
          onPointerUp={() => playSound(value, true)}
          onKeyUp={() => playSound(value, true)}
        />
      </label>
      <fieldset className="ca-tunes" disabled={!value.on}>
        <legend>Sound</legend>
        {TUNES.map((t) => (
          <label key={t.id} className={value.tune === t.id ? 'is-active' : ''}>
            <input
              type="radio" name={compact ? 'tune-menu' : 'tune'} checked={value.tune === t.id}
              onChange={() => onChange({ ...value, tune: t.id })}
              onClick={() => playSound({ ...value, tune: t.id }, true)}
            />
            <span><strong>{t.name}</strong>{!compact && <small>{t.hint}</small>}</span>
          </label>
        ))}
      </fieldset>
    </div>
  );
}

export default function SettingsView({
  sound, onSound, notify, onNotify, onPassword, onTour, onStaffTour, onExport, onImport,
}: {
  sound: SoundPrefs;
  onSound: (p: SoundPrefs) => void;
  notify: NotificationPermission | 'unsupported';
  onNotify: () => void;
  onPassword: () => void;
  onTour: () => void;
  /** Owner only. */
  onStaffTour?: () => void;
  /** Admin only: download every chat and customer, and put a backup back. */
  onExport?: () => void;
  onImport?: (file: File) => Promise<{ conversations: number; messages: number; contacts: number }>;
}) {
  return (
    <section className="ca-crm">
      <div className="ca-crm-main">
        <div className="ca-crm-head">
          <div>
            <h1>Settings</h1>
            <p className="ca-muted">Sound, alerts and the app are set separately on each device.</p>
          </div>
        </div>
        <div className="ca-settings">
          <div className="ca-panel is-tall">
            <h2>Sound</h2>
            <SoundControls value={sound} onChange={onSound} />
          </div>
          <div className="ca-panel">
            <h2>Install the app</h2>
            <p className="ca-muted">Put the CRM on your phone’s home screen or your computer and open it like any other app.</p>
            <InstallAction />
          </div>
          <div className="ca-panel">
            <h2>Alerts on this device</h2>
            <p className="ca-muted">Show a notification when a message arrives while you are in another window.</p>
            {notify === 'granted' ? <p className="ca-ok">Alerts are on.</p>
              : notify === 'denied' ? <p className="ca-alert">Alerts are blocked. Allow notifications for this site in your browser settings.</p>
                : notify === 'unsupported' ? <p className="ca-alert">This browser doesn’t support alerts. On iPhone, install the app first.</p>
                  : <button type="button" className="ca-btn ca-btn-ghost ca-btn-sm" onClick={onNotify}>Turn on alerts</button>}
          </div>
          <div className="ca-panel ca-set-password">
            <h2>Password</h2>
            <p className="ca-muted">Changing it signs out your other devices.</p>
            <button type="button" className="ca-btn ca-btn-ghost ca-btn-sm" onClick={onPassword}>Change my password</button>
          </div>
          <div className="ca-panel">
            <h2>Learn the console</h2>
            <p className="ca-muted">Step-by-step guides you can repeat any time.</p>
            <div className="ca-row">
              <button type="button" className="ca-btn ca-btn-ghost ca-btn-sm" onClick={onTour}>Take the tour</button>
              {onStaffTour && <button type="button" className="ca-btn ca-btn-ghost ca-btn-sm" onClick={onStaffTour}>How to create staff</button>}
            </div>
          </div>
          {onExport && onImport && <Backup onExport={onExport} onImport={onImport} />}
        </div>
      </div>
    </section>
  );
}

function Backup({ onExport, onImport }: { onExport: () => void; onImport: (file: File) => Promise<{ conversations: number; messages: number; contacts: number }> }) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState('');
  const [error, setError] = useState('');

  const pick = async (file?: File) => {
    if (!file) return;
    setBusy(true);
    setError('');
    setNote('');
    try {
      const n = await onImport(file);
      setNote(n.conversations + n.messages + n.contacts ? `Added ${n.conversations} chats, ${n.messages} messages and ${n.contacts} customers.` : 'Everything in this file was already here.');
    } catch (e) {
      setError(e instanceof SyntaxError ? 'This is not a CRM backup file.' : (e as Error).message);
    } finally {
      setBusy(false);
      if (input.current) input.current.value = '';
    }
  };

  return (
    <div className="ca-panel ca-set-backup">
      <h2>Backup of all chats</h2>
      <p className="ca-muted">Export saves every chat and customer from all branches in one file. Import adds what is missing from such a file and never changes what is already here.</p>
      <div className="ca-row">
        <button type="button" className="ca-btn ca-btn-ghost ca-btn-sm" onClick={onExport}>Export all chats</button>
        <button type="button" className="ca-btn ca-btn-ghost ca-btn-sm" disabled={busy} onClick={() => input.current?.click()}>{busy ? 'Importing…' : 'Import chats'}</button>
        <input ref={input} type="file" accept=".json,application/json" hidden onChange={(e) => pick(e.target.files?.[0])} />
      </div>
      {note && <p className="ca-ok" role="status">{note} <button type="button" className="ca-link" onClick={() => window.location.reload()}>Reload the CRM</button></p>}
      {error && <p className="ca-error" role="alert">{error}</p>}
      <p className="ca-muted ca-small">The file holds patient details. Keep it somewhere safe.</p>
    </div>
  );
}
