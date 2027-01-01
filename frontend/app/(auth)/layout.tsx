import Image from 'next/image'
import { Logo } from '@/components/brand/logo'
import { LanguageSwitcher } from '@/components/shared/language-switcher'

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
      <div className="flex flex-col">
        <header className="flex h-16 items-center justify-between px-4 md:px-8">
          <Logo />
          <LanguageSwitcher />
        </header>
        <main id="main" className="flex flex-1 items-center justify-center px-4 py-10 md:px-8">
          <div className="w-full max-w-md">{children}</div>
        </main>
      </div>
      <aside className="relative hidden overflow-hidden bg-primary lg:block">
        <Image
          src="/images/hero-community.png"
          alt=""
          fill
          sizes="50vw"
          className="object-cover opacity-40 mix-blend-luminosity"
        />
        <div className="relative flex h-full flex-col justify-end gap-4 p-12 text-primary-foreground">
          <p className="font-serif text-3xl leading-snug font-semibold text-balance">
            {'"Knowing the law gave me the courage to ask for what was already mine."'}
          </p>
          <p className="text-primary-foreground/80">Legal awareness for every woman in India.</p>
        </div>
      </aside>
    </div>
  )
}
