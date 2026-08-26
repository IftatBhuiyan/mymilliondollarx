type TopActionsProps = {
  onClaim: (source: HTMLElement) => void
}

export function TopActions({ onClaim }: TopActionsProps) {
  return (
    <div className="top-actions">
      <button
        type="button"
        className="outline-button claim-button"
        onClick={(event) => onClaim(event.currentTarget)}
      >
        Claim a spot
      </button>
    </div>
  )
}
