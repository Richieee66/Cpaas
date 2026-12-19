import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import '../style.css'

export const metadata: Metadata = {
  title: 'SMPP、Webhook 与 CMPP · 通信协议实验室',
  description: '通过可交互动画学习国内 CMPP 短信收发、国际短信的 HTTPS 接入、SMPP 投递、送达回执和 WhatsApp Webhook 事件通知。',
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="zh-CN" suppressHydrationWarning><body>{children}</body></html>
}
