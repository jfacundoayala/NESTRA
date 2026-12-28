import { useLanguage } from '../i18n'
import { Switch } from './Mine'
import { MyAccount } from './MyAccount'
import { Window } from './Window'

/** The account of the person and their language. The account is who they are here, so nothing else is asked. */
export function Profile({ onClose }: { onClose: () => void }) {
  const { t, english, switchLanguage } = useLanguage()
  return (
    <Window narrow title={t('mineProfile')} onClose={onClose}>
      <div className="person">
        <section>
          <h3>{t('mineAccount')}</h3>
          <MyAccount />
        </section>
        <section className="tongue">
          <h3>{t('mineLanguage')}</h3>
          <Switch label={t('mineLanguage')} value={english ? 'en' : 'es'} onChange={(to) => { if ((to === 'en') !== english) switchLanguage() }} options={[['es', 'Español'], ['en', 'English']]} />
        </section>
      </div>
    </Window>
  )
}
