import { MessageOutlined, SendOutlined } from '@ant-design/icons';
import { Alert, Button, Drawer, Input } from 'antd';
import { Fragment, useEffect, useRef, useState, type ComponentRef, type FormEvent } from 'react';
import { api } from '../api';

type Turn = { question: string; reply: string };

export default function CheckChat({ url, scope }: { url: string; scope: string }) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState('');
  const [history, setHistory] = useState<Turn[]>([]);
  const [pending, setPending] = useState('');
  const [error, setError] = useState('');
  const input = useRef<ComponentRef<typeof Input.TextArea>>(null);
  const log = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open && log.current) log.current.scrollTop = log.current.scrollHeight;
  }, [open, history, pending]);

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const question = draft.trim();
    if (!question || pending) return;
    setPending(question);
    setDraft('');
    setError('');
    try {
      const { reply } = await api.post<{ reply: string }>(url, { question, history: history.slice(-4) });
      setHistory([...history, { question, reply }]);
    } catch (e) {
      setError((e as Error).message);
      setDraft(question);
    } finally {
      setPending('');
    }
  }

  return <>
    <Button className="check-chat-trigger no-print" aria-label="打开检查助手" title="打开检查助手"
      aria-expanded={open} tabIndex={open ? -1 : 0} type="primary" shape="circle" size="large"
      icon={<MessageOutlined />} onClick={() => setOpen(true)} />
    <Drawer title="检查助手" rootClassName="no-print" classNames={{ body: 'check-chat-body' }}
      size="min(420px, 100vw)" mask={false} open={open} onClose={() => setOpen(false)}
      afterOpenChange={(visible) => { if (visible) input.current?.focus({ preventScroll: true }); }}>
      <div className="check-chat-scope"><strong>当前检查</strong><span>{scope}</span></div>
      <div className="check-chat-log" ref={log} role="log" aria-label="对话记录">
        <div className="check-chat-bubble">
          可以问我这次检查发现了什么、依据是什么，或某项问题该怎么改。
        </div>
        {history.map((turn, index) => <Fragment key={index}>
          <div className="check-chat-bubble check-chat-question"><b>你</b>{turn.question}</div>
          <div className="check-chat-bubble"><b>检查助手</b>{turn.reply}</div>
        </Fragment>)}
        {pending && <>
          <div className="check-chat-bubble check-chat-question"><b>你</b>{pending}</div>
          <div className="muted" role="status">正在查看本次检查结果…</div>
        </>}
      </div>
      <form className="check-chat-form" onSubmit={send}>
        {error && <Alert type="error" showIcon title={error} />}
        <Input.TextArea ref={input} aria-label="关于本次检查的问题" placeholder="例如：这次有哪些需要整改的问题？"
          rows={2} maxLength={2000} value={draft} readOnly={!!pending} onChange={(e) => setDraft(e.target.value)} />
        <div className="check-chat-actions">
          <span className="muted">本次检查项目与结果将随问题发送给 AI。答复仅供参考。</span>
          <Button type="primary" htmlType="submit" icon={<SendOutlined />} loading={!!pending} disabled={!draft.trim()}>发送</Button>
        </div>
      </form>
    </Drawer>
  </>;
}
