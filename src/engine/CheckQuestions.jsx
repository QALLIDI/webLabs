import { useState } from 'react';

// 2 à 3 questions rapides en fin de leçon.
export default function CheckQuestions({ questions }) {
  const [answers, setAnswers] = useState(() => questions.map(() => null));
  const score = answers.filter((a, i) => a === questions[i].correctIndex).length;
  const finished = answers.every((a) => a !== null);

  return (
    <div className="checks">
      {questions.map((q, qi) => {
        const a = answers[qi];
        return (
          <fieldset key={qi} className="card question">
            <legend className="strong">{qi + 1}. {q.prompt}</legend>
            <div className="q-options">
              {q.options.map((o, oi) => {
                let cls = 'option';
                if (a !== null && oi === q.correctIndex) cls += ' option-ok';
                else if (a === oi) cls += ' option-ko';
                return (
                  <button
                    key={oi}
                    type="button"
                    className={cls}
                    disabled={a !== null}
                    onClick={() => setAnswers(answers.map((x, i) => (i === qi ? oi : x)))}
                  >
                    {o}
                  </button>
                );
              })}
            </div>
            {a !== null && (
              <p className={a === q.correctIndex ? 'success' : 'error'}>
                <strong>{a === q.correctIndex ? 'Exact. ' : 'Pas tout à fait. '}</strong>{q.explanation}
              </p>
            )}
          </fieldset>
        );
      })}
      {finished && <p className="strong">Score : {score} / {questions.length}</p>}
    </div>
  );
}
