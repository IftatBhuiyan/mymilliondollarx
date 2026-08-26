import type { CampaignZoneView } from '../view-model/campaignView'

type AccessibleZoneListProps = {
  zones: CampaignZoneView[]
  selectedZoneId: string | null
  onSelect: (zone: CampaignZoneView, source: HTMLElement) => void
}

const currency = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
})

export function AccessibleZoneList({
  zones,
  selectedZoneId,
  onSelect,
}: AccessibleZoneListProps) {
  return (
    <section className="accessible-zone-list" aria-labelledby="zone-list-title">
      <div className="zone-list-heading">
        <p className="section-eyebrow">Accessible inventory</p>
        <h2 id="zone-list-title">Inspect every placement</h2>
        <p>
          The 3D markers are mirrored here so the complete campaign works
          without WebGL, precision pointing, or motion.
        </p>
      </div>
      <div className="zone-list-grid">
        {zones.map((zone) => {
          const isSelected = zone.id === selectedZoneId
          const amount =
            zone.status === 'installed' && zone.sponsor
              ? zone.sponsor.paidAmount
              : zone.price
          return (
            <button
              className={`zone-list-item zone-list-item--${zone.status}`}
              key={zone.id}
              type="button"
              aria-pressed={isSelected}
              onClick={(event) => onSelect(zone, event.currentTarget)}
            >
              <span>Zone {zone.number}</span>
              <strong>{zone.location}</strong>
              <span>
                {zone.status} · {currency.format(amount)} · {zone.roadPixels}{' '}
                road pixels
              </span>
            </button>
          )
        })}
      </div>
    </section>
  )
}
