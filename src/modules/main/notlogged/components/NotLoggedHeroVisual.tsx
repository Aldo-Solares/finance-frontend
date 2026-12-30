import { CardArtwork } from '@/modules/debts/card/components/card-artwork'
import { formatMoney } from '@/shared/utils/number-format'

const payments = [
  { bank: 'BBVA', card: 'Azul', day: 12, amount: 3240 },
  { bank: 'Nu', card: 'Morada', day: 18, amount: 1480 },
]
const months = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun']
const expenses = [8300, 5150, 11000, 9640, 6900, 12480]

export function NotLoggedHeroVisual() {
  return (
    <figure className="w-full max-w-lg rounded-3xl border border-white/10 bg-white p-5 text-[#19171a] shadow-2xl shadow-black/25 sm:p-7 lg:justify-self-end">
      <figcaption className="flex items-center justify-between gap-3">
        <span className="text-sm font-medium">Gasto mensual</span>
        <span className="rounded-full bg-primary-soft px-3 py-1 text-xs text-[#85435d]">Ejemplo</span>
      </figcaption>
      <p className="mt-1 text-3xl font-semibold tracking-tight">{formatMoney(expenses[5])}</p>
      <div className="mt-4 flex gap-3 sm:gap-5">
        {months.map((month, index) => (
          <div key={month} className="flex min-w-0 flex-1 flex-col items-center gap-2">
            <div className="flex h-24 w-full items-end">
              <div className={`w-full rounded-t-lg ${index === months.length - 1 ? 'bg-primary' : 'bg-[#efd7e1]'}`}
                style={{ height: expenses[index] / Math.max(...expenses) * 100 + '%' }} />
            </div>
            <span className="text-xs text-text-muted">{month}</span>
            <span className="sr-only">{formatMoney(expenses[index])}</span>
          </div>
        ))}
      </div>
      <h2 className="mt-5 border-t border-border pt-4 text-sm font-semibold">Próximos pagos</h2>
      {payments.map(({ bank, card, day, amount }) => (
        <div key={bank} className="mt-3 flex items-center gap-3">
          <CardArtwork bank={bank} cardName={card} imagePath={`/images/cards/active/${bank}-${card}.png`} size="dashboard-compact" />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium">{bank} · {card}</p>
            <p className="text-xs text-text-muted">{day} de julio</p>
          </div>
          <span className="text-sm font-semibold tabular-nums">{formatMoney(amount)}</span>
        </div>
      ))}
    </figure>
  )
}
