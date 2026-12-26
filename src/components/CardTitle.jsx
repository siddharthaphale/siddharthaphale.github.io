// Keep hyphenated terms and the final pair of words together where space allows.
export default function CardTitle({ children }) {
  return children.split(/(\S+\s+\S+$|\S+-\S+)/).map((part, i) =>
    i % 2 ? <span className="title-phrase" key={i}>{part}</span> : part
  )
}
