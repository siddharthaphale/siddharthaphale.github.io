export default function WorkshopVenue({ paper, expanded = false }) {
  const { conference, acronym } = paper.workshop
  const name = `${paper.venue}\u00a0(${acronym})`
  return (
    <span className="workshop-venue" title={expanded ? undefined : name}>
      {conference} {paper.year} Workshop {expanded ? `·\u00a0${name}` : `(${acronym})`}
    </span>
  )
}
