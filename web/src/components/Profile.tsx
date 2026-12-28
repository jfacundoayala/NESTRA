import { useState } from 'react'
import { useLanguage } from '../i18n'
import { useStore } from '../store'
import { Switch } from './Mine'
import { MyAccount } from './MyAccount'
import { Window } from './Window'

/** Who the person is, apart from what they make: their name, their account and their language. */
export function Profile({ onClose }: { onClose: () => void }) {
  const { t, english, switchLanguage } = useLanguage()
  const { person, update } = useStore()
  const [form, setForm] = useState(person ?? { name: '', city: '' })
  const [saved, setSaved] = useState(false)
  const change = (part: Partial<typeof form>) => { setForm({ ...form, ...part }); setSaved(false) }
  return (
    <Window narrow title={t('mineProfile')} onClose={onClose}>
      <div className="person">
        <section>
          <h3>{t('mineAccount')}</h3>
          <MyAccount />
        </section>
        <form className="fields" onSubmit={(event) => { event.preventDefault(); update({ person: { name: form.name.trim(), city: form.city.trim() } }); setSaved(true) }}>
          <label>{t('minePerson')}<input maxLength={42} autoComplete="name" value={form.name} onChange={(e) => change({ name: e.target.value })} /></label>
          <label>{t('mineCity')}<input maxLength={55} autoComplete="address-level2" value={form.city} onChange={(e) => change({ city: e.target.value })} /></label>
          <div className="ends"><button className="cta">{t('save')}</button><span className="said" role="status">{saved && `✓ ${t('minePersonSaved')}`}</span></div>
        </form>
        <section className="tongue">
          <h3>{t('mineLanguage')}</h3>
          <Switch label={t('mineLanguage')} value={english ? 'en' : 'es'} onChange={(to) => { if ((to === 'en') !== english) switchLanguage() }} options={[['es', 'Español'], ['en', 'English']]} />
        </section>
      </div>
    </Window>
  )
}
