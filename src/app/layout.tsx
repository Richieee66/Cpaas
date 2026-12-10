import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import '../style.css'

export const metadata: Metadata = {
  title: 'SMPP · 通信协议实验室',
  description: '通过可交互动画学习国际短信的 HTTPS 接入、SMPP 投递与送达回执。',
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="zh-CN" suppressHydrationWarning><body>{children}</body></html>
}
