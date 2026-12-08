import './globals.css';
import type {Metadata} from 'next';
export const metadata:Metadata={title:'MatchForge — Intelligent Talent Matching',description:'Find the right opportunity or person with AI-powered matching.'};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en"><body>{children}</body></html>}
