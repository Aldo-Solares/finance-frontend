// @/modules/user/components/user-settings.tsx
'use client'

import {
  Bell, BellRing, CalendarClock, CandlestickChart, CircleDollarSign,
  CreditCard, EyeOff, LoaderCircle, Mail, Moon, UserRound, WalletCards,
  type LucideIcon,
} from 'lucide-react'
import { useActionState, type ReactNode } from 'react'
import { useFormStatus } from 'react-dom'
import { SelectInput } from '@/shared/inputs/select-input'
import {
  updateDarkModeAction, updateDebtPreferencesAction,
  updateTradingMarketsAction,
  updateTradingDisplayCurrencyAction,
} from '@/modules/user/actions/user-settings.actions'
import type { UserSettings as UserSettingsType, DebtPreferences } from '@/modules/user/schemas/user-settings.schema'
import type { Debtor } from '@/modules/debts/debtor/schemas/debtor.schema'
import { getUserCardLabel, type UserCard } from '@/modules/debts/user-card/schemas/user-card.schema'

type UserSettingsProps = {
  userSettings: UserSettingsType
  debtors: Debtor[]
  cards: UserCard[]
}

const initialState = { success: false, message: null, data: null }

export function UserSettings({ userSettings, debtors, cards }: UserSettingsProps) {
  const [darkState, darkAction] = useActionState(updateDarkModeAction, initialState)
  const [tradingState, tradingAction] = useActionState(updateTradingMarketsAction, initialState)
  const [currencyState, currencyAction] = useActionState(updateTradingDisplayCurrencyAction, initialState)
  const dark = darkState.data?.darkMode ?? userSettings.darkMode
  const us = tradingState.data?.tradingUsEnabled ?? userSettings.tradingUsEnabled
  const mx = tradingState.data?.tradingMxEnabled ?? userSettings.tradingMxEnabled
  const currency = currencyState.data?.tradingDisplayCurrency ?? userSettings.tradingDisplayCurrency

  return (
    <div className="space-y-5">
      <DebtPreferencesControls userSettings={userSettings} debtors={debtors} cards={cards} />
      <SettingsSection title="Apariencia" icon={Moon}>
        <form noValidate action={darkAction}>
          <input type="hidden" name="active" value={String(!dark)} />
          <SettingsRow icon={Moon} title="Modo oscuro" description="Utiliza una apariencia oscura para la aplicación.">
            <SettingsToggle enabled={dark} />
          </SettingsRow>
        </form>
      </SettingsSection>
      <SettingsSection title="Trading" icon={CandlestickChart}>
        <form noValidate action={currencyAction}>
          <SettingsRow icon={CircleDollarSign} title="Moneda de las proyecciones" description="Solo cambia las proyecciones. Los demás importes se muestran en USD para Estados Unidos y MXN para México.">
            <CurrencySelect key={currency} value={currency} />
          </SettingsRow>
        </form>
        {(['US', 'MX'] as const).map(market => (
          <form key={market} noValidate action={tradingAction}>
            <input type="hidden" name="tradingUsEnabled" value={String(market === 'US' ? !us : us)} />
            <input type="hidden" name="tradingMxEnabled" value={String(market === 'MX' ? !mx : mx)} />
            <SettingsRow icon={CandlestickChart} title={market === 'US' ? 'Mercado USA' : 'Mercado México'}
              description="Muestra el mercado, su dashboard y sus instrumentos.">
              <SettingsToggle enabled={market === 'US' ? us : mx} />
            </SettingsRow>
          </form>
        ))}
      </SettingsSection>
    </div>
  )
}

function SettingsSection({ title, icon: Icon, children }: { title: string; icon: LucideIcon; children: ReactNode }) {
  return (
    <section className="overflow-hidden rounded-2xl border border-border bg-background shadow-sm">
      <header className="flex items-center gap-3 border-b border-border bg-surface/35 px-5 py-4 sm:px-6">
        <Icon className="size-4 text-primary" aria-hidden="true" />
        <h2 className="text-sm font-semibold text-foreground">{title}</h2>
      </header>
      <div className="divide-y divide-border">{children}</div>
    </section>
  )
}

function SettingsRow({ icon: Icon, title, description, children }: {
  icon: LucideIcon; title: string; description: string; children: ReactNode
}) {
  return (
    <div className="flex min-h-[76px] flex-wrap items-center justify-between gap-x-5 gap-y-3 px-5 py-4 transition-colors hover:bg-surface/40 sm:px-6">
      <div className="flex min-w-[min(100%,14rem)] flex-1 items-center gap-3.5">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-border bg-surface text-text-muted">
          <Icon className="size-4" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <p className="text-sm font-medium text-foreground">{title}</p>
          <p className="mt-0.5 max-w-xl text-xs leading-5 text-text-muted">{description}</p>
        </div>
      </div>
      <div className="ml-auto shrink-0">{children}</div>
    </div>
  )
}

function DebtPreferencesControls({ userSettings, debtors, cards }: UserSettingsProps) {
  const [state, action, saving] = useActionState(updateDebtPreferencesAction, initialState)
  const current = state.data ?? userSettings
  const preferences: DebtPreferences = {
    defaultDebtorId: current.defaultDebtorId,
    defaultUserCardId: current.defaultUserCardId,
    paymentReminderDays: current.paymentReminderDays,
    paymentEmailReminderDays: current.paymentEmailReminderDays,
    overduePaymentNotifications: current.overduePaymentNotifications,
    hideAmounts: current.hideAmounts,
  }
  const rows = [
    { key: 'defaultDebtorId', icon: UserRound, title: 'Deudor predeterminado', description: 'Se selecciona al crear movimientos.',
      options: [{ value: '', label: 'Sin preferencia' }, ...debtors.filter(d => d.active).map(d => ({ value: String(d.debtorId), label: d.name }))] },
    { key: 'defaultUserCardId', icon: CreditCard, title: 'Tarjeta predeterminada', description: 'Se usa al crear un periodo sin tarjeta seleccionada.',
      options: [{ value: '', label: 'Sin preferencia' }, ...cards.filter(c => c.visible).map(c => ({ value: String(c.userCardId), label: getUserCardLabel(c) }))] },
  ] as const
  const options = [
    { value: '0', label: 'No avisar' },
    ...[1, 3, 5, 7].map(n => ({ value: String(n), label: n === 1 ? '1 día' : n + ' días' })),
  ]
  const reminders = [
    { key: 'paymentReminderDays', icon: CalendarClock, title: 'Próximos pagos en la app',
      description: 'La campana muestra los pagos pendientes desde el plazo elegido hasta el vencimiento.', options },
    { key: 'paymentEmailReminderDays', icon: Mail, title: 'Próximos pagos por correo',
      description: 'Recibe un correo por estado de cuenta dentro del plazo elegido, sin incluir importes.', options },
  ] as const

  function renderPreference(row: (typeof rows)[number] | (typeof reminders)[number]) {
    return (
      <form key={row.key} action={action}>
        {Object.entries(preferences).filter(([key]) => key !== row.key).map(([key, value]) => (
          <input key={key} type="hidden" name={key} value={value === null ? '' : String(value)} />
        ))}
        <SettingsRow icon={row.icon} title={row.title} description={row.description}>
          <PreferenceSelect key={String(preferences[row.key])} name={row.key} options={row.options}
            value={String(preferences[row.key] ?? '')} />
        </SettingsRow>
      </form>
    )
  }

  return (
    <fieldset className="min-w-0 space-y-5" disabled={saving}>
      {state.message && <p role="alert" className="text-sm text-red-600">{state.message}</p>}
      <SettingsSection title="Deudas" icon={WalletCards}>
        {rows.map(renderPreference)}
      </SettingsSection>
      <SettingsSection title="Notificaciones" icon={Bell}>
        {reminders.map(renderPreference)}
        <form action={action}>
          {Object.entries(preferences).map(([field, value]) =>
            <input key={field} type="hidden" name={field} value={field === 'overduePaymentNotifications' ? String(!preferences.overduePaymentNotifications) : value === null ? '' : String(value)} />)}
          <SettingsRow icon={BellRing} title="Pagos vencidos en la app" description="Muestra avisos de periodos con pagos pendientes después del vencimiento.">
            <SettingsToggle enabled={preferences.overduePaymentNotifications} />
          </SettingsRow>
        </form>
      </SettingsSection>
      <SettingsSection title="Privacidad" icon={EyeOff}>
        <form action={action}>
          {Object.entries(preferences).map(([field, value]) =>
            <input key={field} type="hidden" name={field} value={field === 'hideAmounts' ? String(!preferences.hideAmounts) : value === null ? '' : String(value)} />)}
          <SettingsRow icon={EyeOff} title="Ocultar importes" description="Oculta los importes en los resúmenes de la aplicación.">
            <SettingsToggle enabled={preferences.hideAmounts} />
          </SettingsRow>
        </form>
      </SettingsSection>
    </fieldset>
  )
}

function PreferenceSelect({ name, options, value }: {
  name: string; options: readonly { value: string; label: string }[]; value: string
}) {
  const { pending } = useFormStatus()
  return <SelectInput id={name} name={name} options={options} defaultValue={value}
    disabled={pending} submitOnChange className="min-w-40" />
}

function CurrencySelect({ value }: { value: 'MXN' | 'USD' }) {
  const { pending } = useFormStatus()
  return (
    <div className="flex items-center gap-2">
      <SelectInput id="trading-display-currency" name="currency"
        options={[{ value: 'MXN', label: 'MXN' }, { value: 'USD', label: 'USD' }]}
        defaultValue={value} disabled={pending} submitOnChange className="min-w-36" />
      {pending && <LoaderCircle className="size-4 animate-spin text-primary" />}
    </div>
  )
}

function SettingsToggle({ enabled }: { enabled: boolean }) {
  const { pending } = useFormStatus()
  return (
    <button type="submit" disabled={pending} aria-pressed={enabled}
      aria-label={enabled ? 'Desactivar preferencia' : 'Activar preferencia'}
      className={['relative flex h-7 w-12 shrink-0 items-center rounded-full border p-0.5 transition-all',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40',
        enabled ? 'border-primary bg-primary' : 'border-border bg-surface',
        pending ? 'cursor-not-allowed opacity-60' : 'cursor-pointer'].join(' ')}>
      {pending ? <LoaderCircle className="mx-auto size-4 animate-spin" /> :
        <span className={['block size-6 rounded-full bg-background shadow-sm transition-transform',
          enabled ? 'translate-x-5' : 'translate-x-0'].join(' ')} />}
    </button>
  )
}
