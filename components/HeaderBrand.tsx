import Link from 'next/link'
import Image from 'next/image'

export default function HeaderBrand() {
  return (
    <Link href="/" aria-label="Tết Countdown · Trang chủ"
      className="inline-flex shrink-0 items-center gap-2 rounded-lg text-yellow-300 transition-colors hover:text-yellow-100 focus-visible:outline-2 focus-visible:outline-offset-4">
      <Image src="/icon.ico" alt="" width={32} height={32} unoptimized />
      <span className="font-serif text-[15px] font-semibold tracking-tight sm:text-xl">Tết Countdown</span>
    </Link>
  )
}
