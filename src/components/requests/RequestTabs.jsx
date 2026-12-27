/** Incoming / outgoing switch with a count on each tab. */
function RequestTabs({ tab, onChange, incomingCount, outgoingCount }) {
  const tabClass = (name) =>
    tab === name
      ? 'flex items-center gap-2 pb-2 border-b-2 border-primary text-label-md font-label-md text-primary uppercase'
      : 'flex items-center gap-2 pb-2 border-b-2 border-transparent text-label-md font-label-md text-on-surface-variant hover:text-on-surface uppercase transition-colors'

  return (
    <div className="mt-stack-md flex gap-stack-lg border-b-[3px] border-primary" role="tablist">
      <button type="button" role="tab" aria-selected={tab === 'incoming'} onClick={() => onChange('incoming')} className={tabClass('incoming')}>
        Incoming
        <span className="px-2 py-0.5 rounded-full bg-primary text-on-primary font-data-sm text-data-sm">
          {incomingCount}
        </span>
      </button>
      <button type="button" role="tab" aria-selected={tab === 'outgoing'} onClick={() => onChange('outgoing')} className={tabClass('outgoing')}>
        Outgoing
        <span className="px-2 py-0.5 rounded-full bg-surface-container-high text-on-surface-variant font-data-sm text-data-sm">
          {outgoingCount}
        </span>
      </button>
    </div>
  )
}

export default RequestTabs
