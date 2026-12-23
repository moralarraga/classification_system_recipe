import {useState} from 'react';
import {supabase} from '../lib/supabase.js';
import {useT} from '../lib/i18n.js';

// Magic-link sign-in so saved recipes follow you across devices. Hidden when Supabase isn't configured.
export default function Account({user, savedCount}) {
  const t = useT();
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState('');
  const [msg, setMsg] = useState('');
  if (!supabase) return null;
  if (user) {
    return (
      <div className="account">
        <span className="muted">{user.email} · {savedCount} {t('saved')}</span>
        <button type="button" className="ghost small" onClick={() => supabase.auth.signOut()}>{t('signOut')}</button>
      </div>
    );
  }
  const send = async (e) => {
    e.preventDefault();
    const {error} = await supabase.auth.signInWithOtp({email, options: {emailRedirectTo: location.origin}});
    setMsg(error ? error.message : t('checkEmail'));
  };
  return (
    <div className="account">
      {!open ? (
        <button type="button" className="ghost small" onClick={() => setOpen(true)}>{t('signIn')}</button>
      ) : (
        <form onSubmit={send} className="account-form">
          <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" aria-label={t('email')} />
          <button type="submit" className="ghost small">{t('sendLink')}</button>
          {msg && <p className="muted">{msg}</p>}
        </form>
      )}
    </div>
  );
}
