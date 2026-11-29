export function explainHistoryCheck(checkItem: string, text: string) {
  const prefix = `【${checkItem}】`;
  const value = text.startsWith(prefix) ? text.slice(prefix.length).trim() : text;
  const normalized = value.normalize('NFKC').trim();
  let explanation = '';

  if (normalized === '无实验') {
    explanation = '原表注明没有实验；应结合课程要求确认本项是否适用。';
  } else if (normalized === '无' && /^(?:如(?:果)?|若)\s*多人授课/.test(checkItem)) {
    explanation = '单人授课不适用；若为多人授课，需核实是否确有缺项。';
  } else if (normalized === '无' && /实验学时|实验课时/.test(checkItem) && /占比|比例/.test(checkItem)) {
    explanation = '无实验学时则不适用；有实验学时则需核实成绩中是否缺少实验占比。';
  } else if (normalized === '1' && /100分|比例|百分/.test(checkItem)) {
    explanation = '表格底层数值 1 可能显示为 100%，也可能是直接填的 1，请核对原表显示。';
  } else {
    const answers = normalized.replace(/[\s、,;/.]+/g, '');
    if (/^[是否]+$/.test(answers)) {
      const questions = checkItem.split(/[，,；;。？！?!]/).map((part) => part.trim()).filter((part) => part.includes('是否'));
      const questionCount = checkItem.match(/是否/g)?.length ?? 0;
      if (answers.length > 1) {
        const canPair = questionCount === answers.length && questions.length === answers.length;
        explanation = canPair
          ? `若按提问顺序填写：${questions.map((question, i) => {
            const short = question.match(/(?:签字是否(?:齐全|完整)|是否签字完整|学时是否一致|时间轴是否矛盾)$/)?.[0];
            if (short && answers[i] === '是') return short.replace('是否', '');
            if (short === '时间轴是否矛盾') return '时间轴无矛盾';
            return `第 ${i + 1} 问答「${answers[i]}」`;
          }).join('；')}。`
          : '原表连写多个是/否，无法确定各自对应哪项，请核对原表。';
      } else if (questionCount > 1) {
        explanation = '检查项含多个问法，仅凭一个是/否无法确定对应哪项。';
      } else if (answers === '否' && questions[0]?.endsWith('是否矛盾')) {
        explanation = '该问法中，「否」表示没有矛盾。';
      }
    }
  }

  return { value, explanation };
}

export default function HistoryCheckFeedback({ checkItem, text }: { checkItem: string; text: string }) {
  const { value, explanation } = explainHistoryCheck(checkItem, text);
  return (
    <dl className="history-check-feedback">
      <dt>检查项</dt>
      <dd><strong>{checkItem}</strong></dd>
      <dt>原表填写</dt>
      <dd>{value}</dd>
      {explanation && <>
        <dt>解读</dt>
        <dd>{explanation}</dd>
      </>}
    </dl>
  );
}
