import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import '../style.css'

export const metadata: Metadata = {
  title: '短信协议动画实验室 · SMPP、CMPP、SGIP、SMGP',
  description: '通过统一播放器学习 SMPP、CMPP、SGIP、SMGP 短信协议和 Webhook 事件通知。',
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="zh-CN" suppressHydrationWarning><body>{children}</body></html>
}
