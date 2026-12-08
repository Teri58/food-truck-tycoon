import { useEffect, useState } from 'preact/hooks';
import { CURRENT_STAGE, GAME_VERSION } from '../core/version';
import { getLang, onLangChange, setLang, t, type Lang } from '../i18n';

const LANGS: Lang[] = ['pl', 'en'];

export function App() {
  const [lang, setLangState] = useState<Lang>(getLang());
  useEffect(() => onLangChange(setLangState), []);

  return (
    <div class="ui-bar" data-testid="ui-bar">
      <span class="ui-version">{t('ui.stage', { stage: CURRENT_STAGE, version: GAME_VERSION })}</span>
      <div class="ui-lang">
        <span>{t('ui.language')}</span>
        {LANGS.map((l) => (
          <button key={l} class={`btn ${l === lang ? 'active' : ''}`} onClick={() => setLang(l)}>
            {l.toUpperCase()}
          </button>
        ))}
      </div>
    </div>
  );
}
