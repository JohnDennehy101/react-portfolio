interface IndividualProjectBackgroundProps {
  background: string
}

const IndividualProjectBackground = ({ background }: IndividualProjectBackgroundProps) => {
  return (
    <article>
      <h3>Project Background</h3>
      <p>{background}</p>
    </article>
  )
}

export default IndividualProjectBackground
