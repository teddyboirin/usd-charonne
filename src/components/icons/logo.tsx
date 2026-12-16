import Image from 'next/image';
import LogoImg from '../../assets/logo.png';

/** Logo officiel USD Charonne (ballon blanc) : à poser sur un fond sombre. */
export default function Logo({ className = 'w-[120px] md:w-[180px]' }: { className?: string }) {
  return <Image src={LogoImg} alt="USD Charonne" sizes="180px" className={`h-auto ${className}`} />;
}
