export default function SuggestedQuestions({ questions, onSelect, disabled }) {
  if (!questions?.length) {
    return null;
  }

  return (
    <div className="suggestions" aria-label="Suggested questions">
      {questions.map((question) => (
        <button disabled={disabled} key={question} onClick={() => onSelect(question)} type="button">
          {question}
        </button>
      ))}
    </div>
  );
}
