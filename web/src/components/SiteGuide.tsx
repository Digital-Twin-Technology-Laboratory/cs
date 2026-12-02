import { Button, Grid, Popover } from 'antd';
import { BookOutlined, CloseOutlined } from '@ant-design/icons';
import { useId, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import type { GuideModule } from '../siteGuide';

export default function SiteGuide({ modules }: { modules: GuideModule[] }) {
  const [open, setOpen] = useState(false);
  const { md } = Grid.useBreakpoint();
  const id = useId();
  const triggerButton = useRef<HTMLButtonElement | HTMLAnchorElement>(null);
  const close = () => {
    setOpen(false);
    triggerButton.current?.focus();
  };

  return <div className="site-guide-anchor" onKeyDown={(event) => {
    if (open && event.key === 'Escape') close();
  }}>
    <Popover trigger="click" placement={md ? 'bottomRight' : 'bottom'} open={open} onOpenChange={setOpen} destroyOnHidden
      getPopupContainer={(trigger) => trigger.parentElement!}
      content={<section id={id} className="site-guide" aria-labelledby={`${id}-heading`}>
        <header className="site-guide-heading">
          <h2 id={`${id}-heading`}>网站使用手册</h2>
          <Button type="text" size="small" icon={<CloseOutlined />} aria-label="关闭使用手册" onClick={close} />
        </header>
        <div className="site-guide-body" tabIndex={0} aria-label="功能说明">
          <p className="site-guide-intro">以下是当前账号可用的功能。两类检查共用每日额度，默认 5 次。排队和检查中暂占额度；出具结果即计次，运行失败不计次。</p>
          {modules.map((module) => <section key={module.path} className="site-guide-module">
            <h3><Link to={module.path} onClick={close}>{module.title}</Link></h3>
            {module.details.map((detail) => <p key={detail}>{detail}</p>)}
            {module.submodules?.map((submodule) => <div key={submodule.path} className="site-guide-submodule">
              <h4><Link to={submodule.path} onClick={close}>{submodule.title}</Link></h4>
              {submodule.details.map((detail) => <p key={detail}>{detail}</p>)}
            </div>)}
          </section>)}
        </div>
      </section>}
    >
      <span className="site-guide-trigger">
        <Button ref={triggerButton} type="text" size="small" icon={<BookOutlined />} aria-expanded={open} aria-controls={open ? id : undefined}>详情</Button>
      </span>
    </Popover>
  </div>;
}
